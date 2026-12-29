import { serve } from "https://deno.land/std@0.168.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2";
import { z } from "npm:zod@3";
import { finalizePurchase } from "../_shared/finalizePurchase.ts";

// One checkout for EcoMarket products and EcoMerch items: exactly one of productId / merchId.
const Body = z
  .object({
    productId: z.string().uuid().optional(),
    merchId: z.string().uuid().optional(),
    quantity: z.number().int().min(1).max(20).default(1),
    phoneNumber: z.string().regex(/^(0[17]\d{8}|254[17]\d{8})$/, "Invalid M-Pesa phone number format").optional(),
    couponCode: z.string().trim().min(1).max(40).optional(),
    delivery: z
      .object({
        fullName: z.string().trim().min(2).max(100),
        address: z.string().trim().min(3).max(200),
        town: z.string().trim().min(2).max(80),
      })
      .optional(),
  })
  .refine((b) => Boolean(b.productId) !== Boolean(b.merchId), { message: "Choose one item to buy" });
const UNAVAILABLE = "This item cannot be ordered right now. Please try again later.";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
};

serve(async (req) => {
  if (req.method === "OPTIONS") {
    return new Response("ok", { headers: corsHeaders });
  }

  try {
    const supabaseUrl = Deno.env.get("SUPABASE_URL")!;
    const supabaseKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!;
    const supabase = createClient(supabaseUrl, supabaseKey);

    // Auth
    const authHeader = req.headers.get("Authorization");
    if (!authHeader) throw new Error("Missing auth");
    const { data: { user }, error: authError } = await supabase.auth.getUser(
      authHeader.replace("Bearer ", "")
    );
    if (authError || !user) throw new Error("Unauthorized");

    const raw = await req.json().catch(() => null);
    const parsed = Body.safeParse({
      ...raw,
      phoneNumber: typeof raw?.phoneNumber === "string" ? raw.phoneNumber.replace(/[\s+]/g, "") || undefined : raw?.phoneNumber ?? undefined,
      couponCode: raw?.couponCode || undefined,
    });
    if (!parsed.success) {
      const issue = parsed.error.issues[0];
      return new Response(
        JSON.stringify({ success: false, error: issue?.message || "Invalid request", fields: parsed.error.flatten().fieldErrors }),
        { status: 400, headers: { ...corsHeaders, "Content-Type": "application/json" } },
      );
    }
    const { productId, merchId, phoneNumber, couponCode, delivery } = parsed.data;
    const quantity = merchId ? parsed.data.quantity : 1;
    const itemId = (merchId || productId)!;

    // Resolve the item and its catalogue price. Prices never come from the browser.
    let itemName: string;
    let unitPrice: number;
    let ownerId: string | null = null;
    if (merchId) {
      const { data: merch } = await supabase
        .from("merch_products")
        .select("id, name, price, stock, is_active")
        .eq("id", merchId)
        .maybeSingle();
      if (!merch || !merch.is_active) throw new Error("Item not found");
      if (merch.stock < quantity) {
        throw new Error(merch.stock > 0 ? `Only ${merch.stock} left in stock` : "This item is out of stock");
      }
      if (!delivery) throw new Error("Delivery details are required");
      // The order record must be able to hold the merch details before any money is requested.
      const { error: schemaErr } = await supabase.from("transactions").select("merch_id, quantity, delivery_details").limit(1);
      if (schemaErr) {
        console.error("transactions is missing the merch columns:", schemaErr.message);
        throw new Error(UNAVAILABLE);
      }
      itemName = quantity > 1 ? `${merch.name} × ${quantity}` : merch.name;
      unitPrice = Number(merch.price);
    } else {
      const { data: product, error: prodErr } = await supabase
        .from("products")
        .select("*")
        .eq("id", productId)
        .single();
      if (prodErr || !product) throw new Error("Product not found");
      // ── FRAUD CHECK 1: Self-buy prevention ──
      if (product.user_id === user.id) {
        throw new Error("You cannot purchase your own product");
      }
      itemName = product.product_name;
      unitPrice = Number(product.price);
      ownerId = product.user_id;
    }

    // All sales and deliveries are handled by the EcoSwarm admin team.
    const { data: adminRow } = await supabase
      .from("user_roles").select("user_id").eq("role", "admin").order("created_at").limit(1).maybeSingle();
    const sellerId = adminRow?.user_id || ownerId;
    if (!sellerId) throw new Error(UNAVAILABLE);

    // Fetch buyer profile
    const { data: buyerProfile } = await supabase
      .from("profiles")
      .select("name")
      .eq("user_id", user.id)
      .single();
    if (!buyerProfile) throw new Error("Profile not found");

    // ── FRAUD CHECK 2: Rate limiting (max 5 purchases per hour) ──
    const oneHourAgo = new Date(Date.now() - 3600000).toISOString();
    const { count: recentPurchases } = await supabase
      .from("transactions")
      .select("*", { count: "exact", head: true })
      .eq("buyer_id", user.id)
      .gte("created_at", oneHourAgo);
    if ((recentPurchases || 0) >= 5) {
      throw new Error("Too many purchases. Please try again later.");
    }

    // ── FRAUD CHECK 3: Duplicate transaction detection ──
    const fiveMinAgo = new Date(Date.now() - 300000).toISOString();
    const { count: duplicateCount } = await supabase
      .from("transactions")
      .select("*", { count: "exact", head: true })
      .eq("buyer_id", user.id)
      .eq(merchId ? "merch_id" : "product_id", itemId)
      .eq("status", "completed")
      .gte("created_at", fiveMinAgo);
    if ((duplicateCount || 0) > 0) {
      throw new Error("Duplicate purchase detected. Please wait before buying this item again.");
    }

    // ── Pricing: full price, optional coupon discount (no EcoPoints) ──
    const totalPrice = unitPrice * quantity;
    let discountAmount = 0;
    let couponId: string | null = null;

    if (couponCode) {
      const { data: couponRes, error: couponErr } = await supabase.rpc("validate_coupon", {
        p_code: couponCode,
        p_amount: totalPrice,
      });
      if (couponErr) throw new Error("Could not validate coupon");
      const c = couponRes as {
        valid: boolean; reason?: string; coupon_id?: string; discount_amount?: number;
      };
      if (!c?.valid) throw new Error(c?.reason || "Invalid coupon code");
      discountAmount = Number(c.discount_amount || 0);
      couponId = c.coupon_id || null;
    }

    const amountDue = Math.max(totalPrice - discountAmount, 0);
    const actualPointsUsed = 0;
    const cashRemaining = amountDue;

    let paymentMethod = "coupon";
    let mpesaReceipt: string | null = null;
    let mpesaCheckoutId: string | null = null;
    let status = "completed";
    let verificationStatus = "verified"; // Full EcoPoints = auto-verified

    if (cashRemaining > 0) {
      if (!phoneNumber) throw new Error("Phone number required for M-Pesa payment");

      // ── M-Pesa STK Push ──
      // Check if real Daraja credentials exist
      const consumerKey = Deno.env.get("MPESA_CONSUMER_KEY");
      const consumerSecret = Deno.env.get("MPESA_CONSUMER_SECRET");
      const shortCode = Deno.env.get("MPESA_SHORTCODE");
      const passkey = Deno.env.get("MPESA_PASSKEY");
      if (!shortCode || !passkey) throw new Error("M-Pesa payments are temporarily unavailable. Please try again later.");
      const callbackToken = Deno.env.get("MPESA_CALLBACK_TOKEN");
      if (!callbackToken) throw new Error("M-Pesa payments are temporarily unavailable. Please try again later.");
      const callbackBase = Deno.env.get("MPESA_CALLBACK_URL") || `${supabaseUrl}/functions/v1/verify-payment`;
      const callbackUrl = `${callbackBase}${callbackBase.includes("?") ? "&" : "?"}token=${encodeURIComponent(callbackToken)}`;

      if (consumerKey && consumerSecret) {
        // ── REAL DARAJA INTEGRATION ──
        const isProduction = Deno.env.get("MPESA_ENVIRONMENT") === "production";
        const baseUrl = isProduction
          ? "https://api.safaricom.co.ke"
          : "https://sandbox.safaricom.co.ke";

        // Step 1: Get OAuth token
        const authStr = btoa(`${consumerKey}:${consumerSecret}`);
        const tokenRes = await fetch(`${baseUrl}/oauth/v1/generate?grant_type=client_credentials`, {
          headers: { Authorization: `Basic ${authStr}` },
        });
        const tokenData = await tokenRes.json();
        if (!tokenData.access_token) throw new Error("M-Pesa authentication failed");

        // Step 2: STK Push
        const timestamp = new Date().toISOString().replace(/[-T:.Z]/g, "").slice(0, 14);
        const password = btoa(`${shortCode}${passkey}${timestamp}`);
        const normalizedPhone = phoneNumber.replace(/\s/g, "").replace(/^0/, "254");

        const stkRes = await fetch(`${baseUrl}/mpesa/stkpush/v1/processrequest`, {
          method: "POST",
          headers: {
            Authorization: `Bearer ${tokenData.access_token}`,
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            BusinessShortCode: shortCode,
            Password: password,
            Timestamp: timestamp,
            TransactionType: "CustomerPayBillOnline",
            Amount: Math.ceil(cashRemaining),
            PartyA: normalizedPhone,
            PartyB: shortCode,
            PhoneNumber: normalizedPhone,
            CallBackURL: callbackUrl,
            AccountReference: `ECO-${itemId.slice(0, 8).toUpperCase()}`,
            TransactionDesc: `EcoMarket: ${itemName}`.slice(0, 50),
          }),
        });

        const stkData = await stkRes.json();
        if (stkData.ResponseCode !== "0") {
          throw new Error(stkData.errorMessage || stkData.CustomerMessage || "M-Pesa STK Push failed");
        }

        mpesaCheckoutId = stkData.CheckoutRequestID;
        paymentMethod = "mpesa";
        status = "pending_payment"; // Will be completed by callback
        verificationStatus = "pending";
      } else {
        // No payment provider configured: refuse rather than mark unpaid orders as paid.
        throw new Error("M-Pesa payments are temporarily unavailable. Please try again later.");
      }
    }

    // Create a pending order only. Fulfilment runs once M-Pesa confirms payment;
    // an EcoMerch order is created from this record at that point, never before.
    const baseRow = {
      buyer_id: user.id,
      seller_id: sellerId,
      product_id: productId ?? null,
      product_name: itemName,
      points_used: 0,
      cash_paid: cashRemaining,
      total_price: totalPrice,
      bonus_points: 0,
      status,
      payment_method: paymentMethod,
      mpesa_receipt: mpesaReceipt,
      mpesa_checkout_id: mpesaCheckoutId,
      verification_status: verificationStatus,
      coupon_id: couponId,
      discount_amount: discountAmount,
    };
    const deliveryDetails = delivery ? { ...delivery, phone: phoneNumber ?? null } : null;
    const extras = merchId
      ? { merch_id: merchId, quantity, delivery_details: deliveryDetails }
      : deliveryDetails ? { delivery_details: deliveryDetails } : {};
    let { data: transaction, error: txErr } = await supabase
      .from("transactions").insert({ ...baseRow, ...extras }).select().single();
    // A product order still goes through when the delivery column has not been added yet.
    if (txErr && !merchId && deliveryDetails) {
      ({ data: transaction, error: txErr } = await supabase.from("transactions").insert(baseRow).select().single());
    }
    if (txErr) throw txErr;

    // Fully discounted orders (no cash due) are confirmed immediately.
    if (status === "completed") {
      await supabase.from("transactions").update({ status: "pending_payment" }).eq("id", transaction.id);
      await finalizePurchase(supabase, transaction.id, null);
    }
    const bonusPoints = 0;
    const commissionAmount = 0;
    const sellerPayout = 0;

    return new Response(
      JSON.stringify({
        success: true,
        transaction,
        transactionId: transaction.id,
        newPoints: 0,
        bonusPoints,
        pointsUsed: actualPointsUsed,
        cashPaid: cashRemaining,
        discountAmount,
        commissionAmount,
        sellerPayout,
        verificationStatus,
        isPending: status === "pending_payment",
      }),
      { headers: { ...corsHeaders, "Content-Type": "application/json" } }
    );
  } catch (error) {
    const msg = error instanceof Error ? error.message : String(error);
    return new Response(
      JSON.stringify({ success: false, error: msg }),
      { status: 400, headers: { ...corsHeaders, "Content-Type": "application/json" } }
    );
  }
});
