// Runs only once a payment is confirmed by Safaricom (ResultCode 0).
// Marks the order completed and triggers redemptions, commission, notifications,
// CO2 awards and the admin delivery thread. Safe to call more than once.
// deno-lint-ignore no-explicit-any
export async function finalizePurchase(supabase: any, txId: string, receipt: string | null) {
  const { data: updated } = await supabase
    .from("transactions")
    .update({
      status: "completed",
      verification_status: "verified",
      verified_at: new Date().toISOString(),
      mpesa_receipt: receipt,
    })
    .eq("id", txId)
    .neq("status", "completed")
    .select()
    .maybeSingle();
  if (!updated) return; // already finalized

  const tx = updated;
  const { data: buyer } = await supabase.from("profiles").select("name").eq("user_id", tx.buyer_id).maybeSingle();
  const buyerName = buyer?.name || "A customer";

  if (tx.coupon_id) {
    await supabase.from("coupon_redemptions").insert({
      coupon_id: tx.coupon_id, user_id: tx.buyer_id, product_id: tx.product_id, discount_amount: tx.discount_amount,
    });
    const { data: c } = await supabase.from("coupons").select("times_used").eq("id", tx.coupon_id).single();
    await supabase.from("coupons").update({ times_used: (c?.times_used || 0) + 1 }).eq("id", tx.coupon_id);
  }

  // EcoMerch: the order exists only from this point, once the payment is confirmed.
  const d = (tx.delivery_details || {}) as { fullName?: string; address?: string; town?: string; phone?: string | null };
  const deliverTo = [d.fullName, d.address, d.town].filter(Boolean).join(", ");
  if (tx.merch_id) {
    const quantity = tx.quantity || 1;
    const stockOf = async () =>
      (await supabase.from("merch_products").select("stock").eq("id", tx.merch_id).maybeSingle()).data?.stock;
    const before = await stockOf();
    const { error: orderErr } = await supabase.from("merch_orders").insert({
      user_id: tx.buyer_id, merch_id: tx.merch_id, quantity, total_price: tx.total_price, points_used: 0,
      shipping_address: deliverTo || null, phone: d.phone || null,
    });
    if (orderErr) {
      console.error("Paid merch order could not be recorded for transaction", tx.id, orderErr.message);
    } else if (typeof before === "number" && (await stockOf()) === before) {
      // Take the items out of stock, unless the database already did so when the order was saved.
      await supabase.rpc("decrement_merch_stock", { p_merch_id: tx.merch_id, p_quantity: quantity });
    }
  }

  const rate = 0.10;
  await supabase.from("platform_commissions").insert({
    transaction_id: tx.id, seller_id: tx.seller_id, buyer_id: tx.buyer_id,
    sale_amount: tx.total_price, commission_amount: Math.round(Number(tx.total_price) * rate * 100) / 100, commission_rate: rate,
  });

  await supabase.from("notifications").insert([
    {
      user_id: tx.seller_id, type: "sale", title: "🎉 New Sale!",
      message: `${buyerName} paid KSh ${Number(tx.cash_paid).toLocaleString()} for "${tx.product_name}". Receipt: ${receipt || "n/a"}`,
      reference_id: tx.id,
    },
    {
      user_id: tx.buyer_id, type: "payment", title: "✅ Payment Verified!",
      message: `Your M-Pesa payment of KSh ${Number(tx.cash_paid).toLocaleString()} for "${tx.product_name}" has been confirmed.`,
      reference_id: tx.id,
    },
  ]);

  await supabase.rpc("award_co2", { p_user_id: tx.buyer_id, p_action_type: "ecomarket_purchase" });

  await supabase.from("messages").insert({
    sender_id: tx.buyer_id, receiver_id: tx.seller_id, product_id: tx.product_id,
    content: `🎉 I just purchased "${tx.product_name}" (M-Pesa receipt ${receipt || "pending"}). ${deliverTo ? `Deliver to: ${deliverTo}.` : "Let's arrange delivery."}`,
  });
}

// deno-lint-ignore no-explicit-any
export async function failPurchase(supabase: any, txId: string, reason: string) {
  const { data } = await supabase
    .from("transactions")
    .update({ status: "failed", verification_status: "failed" })
    .eq("id", txId)
    .eq("status", "pending_payment")
    .select()
    .maybeSingle();
  if (data) {
    await supabase.from("notifications").insert({
      user_id: data.buyer_id, type: "payment", title: "Payment not completed",
      message: `Your M-Pesa payment for "${data.product_name}" was not completed (${reason}). You can try again anytime.`,
      reference_id: data.id,
    });
  }
}
