import { adminDb, settlePayment } from "@/lib/payments";

export async function POST(request: Request) {
  const secret = process.env.CRON_SECRET;
  if (!secret || request.headers.get("authorization") !== `Bearer ${secret}`) {
    return new Response("unauthorized", { status: 401 });
  }
  const db = adminDb();
  const { data, error } = await db.from("orders")
    .select("id, payment_reference")
    .eq("status", "pending").is("paid_at", null)
    .lt("payment_expires_at", new Date().toISOString()).limit(20);
  if (error) return new Response(error.message, { status: 500 });

  let cancelled = 0;
  for (const o of data ?? []) {
    if (o.payment_reference) {
      // Ask Paystack first, so a paid order is never cancelled.
      try {
        const state = await settlePayment(o.payment_reference, new URL(request.url).origin);
        if (!["failed", "abandoned", "reversed"].includes(state)) continue;
      } catch (e) {
        if (!/not found/i.test(String(e))) continue; // Paystack unreachable: try later
      }
    }
    const { data: done } = await db.rpc("expire_order", { p_order_id: o.id });
    if (done) cancelled++;
  }
  return Response.json({ cancelled });
}
