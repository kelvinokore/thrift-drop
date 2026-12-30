// SERVER ONLY: uses the service role key.
import { createClient } from "@supabase/supabase-js";
import { verifyTransaction } from "@/lib/paystack";

export const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

export function adminDb() {
  const key = process.env.SUPABASE_SERVICE_ROLE_KEY ?? process.env.SUPABASE_SECRET_KEY;
  if (!key) throw new Error("SUPABASE_SERVICE_ROLE_KEY is not set");
  return createClient(process.env.NEXT_PUBLIC_SUPABASE_URL!, key, {
    auth: { persistSession: false },
  });
}

/** Asks Paystack about a reference and records the payment if it succeeded. */
export async function settlePayment(reference: string, origin: string): Promise<string> {
  const tx = await verifyTransaction(reference);
  if (tx.status !== "success") return tx.status;
  if (tx.reference !== reference || tx.currency !== "NGN") return "mismatch";

  const db = adminDb();
  const { data: result, error } = await db.rpc("mark_order_paid", {
    p_reference: reference,
    p_amount_kobo: tx.amount,
    p_paid_at: tx.paid_at,
  });
  if (error) throw new Error(error.message);
  if (["paid", "already_paid", "needs_refund"].includes(result)) {
    await sendPaidEmails(reference, origin).catch((e) => console.error("Email error", e));
  }
  return result;
}

const esc = (v: unknown) =>
  String(v ?? "").replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");

async function sendPaidEmails(reference: string, origin: string) {
  const apiKey = process.env.RESEND_API_KEY;
  const owner = process.env.ADMIN_NOTIFY_EMAIL;
  if (!apiKey || !owner) return;

  const db = adminDb();
  const { data: o } = await db.from("orders")
    .select("id, customer_name, phone, email, address, total, needs_refund")
    .eq("payment_reference", reference).single();
  if (!o) return;
  const { data: claimed } = await db.rpc("claim_paid_notification", { p_order_id: o.id });
  if (!claimed) return;

  const total = `₦${Number(o.total).toLocaleString("en-NG")}`;
  const send = async (to: string, subject: string, html: string) => {
    const res = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: { Authorization: `Bearer ${apiKey}`, "Content-Type": "application/json" },
      body: JSON.stringify({
        from: process.env.NOTIFY_FROM ?? "Thrift Drop <onboarding@resend.dev>",
        to: [to], subject, html,
      }),
    });
    if (!res.ok) throw new Error(`Resend ${res.status}: ${await res.text()}`);
  };

  try {
    await send(owner,
      o.needs_refund ? `REFUND NEEDED: ${total} paid on a cancelled order` : `Paid order ${total}`,
      `<p>${esc(o.customer_name)}<br>${esc(o.phone)}<br>${esc(o.address)}</p>
       <p>Paystack reference: ${esc(reference)}</p>
       <p><a href="${origin}/admin/orders/${o.id}">Open this order</a></p>`);
  } catch (e) {
    await db.from("orders").update({ paid_notified: false }).eq("id", o.id);
    throw e;
  }
  // Customer receipts need your own verified sender domain (NOTIFY_FROM).
  if (process.env.NOTIFY_FROM && o.email && !o.needs_refund) {
    await send(o.email, `Payment received: ${total}`,
      `<p>Thank you, ${esc(o.customer_name)}. We received your payment of ${total}.</p>
       <p><a href="${origin}/order/${o.id}">View your order</a></p>`);
  }
}
