// Public endpoint for the homepage "Train your team" form.
// Saves the request and emails it to the EcoSwarm inbox. The recipient is fixed,
// so this cannot be used to send mail to anyone else.
import { createClient } from "npm:@supabase/supabase-js@2";
import { corsHeaders } from "npm:@supabase/supabase-js@2/cors";
import { z } from "npm:zod@3";

const INBOX = "hello@ecoswarm.co.ke";
const TEAM_SIZES = ["1–10", "11–50", "51–200", "200+"] as const;
const FOCUS_AREAS = [
  "School of Climate Literacy and Action",
  "School of Climate and Planetary Health",
  "School of Climate Education and Leadership",
  "School of Climate Policy and Governance",
  "School of Green Enterprise and ESG",
  "General Climate Training",
] as const;

const line = (max: number) =>
  z
    .string()
    .trim()
    .max(max)
    .regex(/^[^\r\n\x00-\x1F\x7F]*$/);
const schema = z.object({
  contactName: line(100).min(2),
  company: line(150).min(2),
  email: line(254).email(),
  phone: line(30)
    .regex(/^$|^[+\d\s().-]{7,30}$/)
    .default(""),
  teamSize: z.enum(TEAM_SIZES),
  focus: z.enum(FOCUS_AREAS),
  message: z
    .string()
    .trim()
    .max(1000)
    .regex(/^[^\x00-\x08\x0B\x0C\x0E-\x1F\x7F]*$/)
    .default(""),
  // Hidden field real visitors never fill in.
  website: z.string().max(0).optional(),
});

const esc = (s: string) =>
  s.replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c] as string);
const json = (body: unknown, status = 200) =>
  new Response(JSON.stringify(body), { status, headers: { ...corsHeaders, "Content-Type": "application/json" } });

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: corsHeaders });
  if (req.method !== "POST") return json({ error: "Method not allowed" }, 405);

  let payload: unknown;
  try {
    payload = await req.json();
  } catch {
    return json({ error: "Invalid request" }, 400);
  }
  const parsed = schema.safeParse(payload);
  if (!parsed.success) return json({ error: "Invalid request", fields: parsed.error.flatten().fieldErrors }, 400);
  const d = parsed.data;

  // 1. Keep a copy, so a request survives an email failure.
  let saved = false;
  try {
    const admin = createClient(Deno.env.get("SUPABASE_URL")!, Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!);
    const { error } = await admin.from("training_enquiries").insert({
      contact_name: d.contactName,
      company: d.company,
      email: d.email,
      phone: d.phone || null,
      team_size: d.teamSize,
      focus: d.focus,
      message: d.message || null,
    });
    if (error) console.error("Could not save training enquiry:", error.message);
    saved = !error;
  } catch (error) {
    console.error("Could not save training enquiry:", (error as Error).message);
  }

  // 2. Email the EcoSwarm inbox; replying goes straight to the visitor.
  let emailed = false;
  const apiKey = Deno.env.get("RESEND_API_KEY");
  if (apiKey) {
    const rows = [
      ["Company", d.company],
      ["Contact", d.contactName],
      ["Work email", d.email],
      ["Phone", d.phone || "Not provided"],
      ["Team size", d.teamSize],
      ["School of interest", d.focus],
    ]
      .map(
        ([k, v]) =>
          `<tr><td style="padding:6px 16px 6px 0;color:#666">${k}</td><td style="padding:6px 0"><strong>${esc(v)}</strong></td></tr>`,
      )
      .join("");
    const res = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: { Authorization: `Bearer ${apiKey}`, "Content-Type": "application/json" },
      body: JSON.stringify({
        from: `EcoSwarm Training <${INBOX}>`,
        to: [INBOX],
        reply_to: d.email,
        subject: `Team training request — ${d.company}`,
        html: `<div style="font-family:Arial,sans-serif;max-width:600px;color:#222">
          <h2 style="color:#174f2b">New team training request</h2>
          <table style="border-collapse:collapse;font-size:14px">${rows}</table>
          <p style="white-space:pre-line;font-size:14px;line-height:1.6">${esc(d.message || "No message.")}</p>
          <p style="font-size:12px;color:#777">Reply to this email to answer ${esc(d.contactName)} directly.</p>
        </div>`,
      }),
    });
    emailed = res.ok;
    if (!res.ok) console.error("Training enquiry email failed with status", res.status);
  } else {
    console.error("RESEND_API_KEY is not set");
  }

  if (!saved && !emailed) return json({ error: "Could not deliver the request" }, 502);
  return json({ ok: true });
});
