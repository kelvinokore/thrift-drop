import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

type OrderData = {
  id: string;
  customer_name: string;
  phone: string;
  email: string | null;
  address: string;
  total: number | string;
  items: { name: string; price: number | string }[];
};

function esc(value: unknown) {
  return String(value ?? "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

export async function POST(request: Request) {
  let orderId = "";
  try {
    const body = await request.json();
    orderId = String(body?.orderId ?? "");
  } catch {
    // ignore bad body
  }
  if (!UUID.test(orderId)) {
    return NextResponse.json({ ok: false }, { status: 400 });
  }

  const apiKey = process.env.RESEND_API_KEY;
  const to = process.env.ADMIN_NOTIFY_EMAIL;
  if (!apiKey || !to) {
    // Not set up yet: do nothing, and do not mark the order as notified
    return NextResponse.json({ ok: false, reason: "email not configured" });
  }

  const supabase = await createClient();

  const { data: claimed } = await supabase.rpc("claim_order_notification", {
    p_order_id: orderId,
  });
  if (!claimed) {
    return NextResponse.json({ ok: true, skipped: true });
  }

  const { data } = await supabase.rpc("get_order", { p_order_id: orderId });
  if (!data) {
    return NextResponse.json({ ok: false }, { status: 404 });
  }
  const order = data as OrderData;

  const origin = new URL(request.url).origin;
  const total = Number(order.total).toLocaleString("en-NG");
  const ref = order.id.slice(0, 8).toUpperCase();
  const safeName = order.customer_name.replace(/[\r\n]+/g, " ");

  const itemsHtml = order.items
    .map(
      (i) =>
        `<li>${esc(i.name)}: ₦${Number(i.price).toLocaleString("en-NG")}</li>`
    )
    .join("");

  const html = `
    <div style="font-family:Arial,sans-serif;max-width:480px">
      <h2 style="margin:0 0 8px">New order: ₦${total}</h2>
      <p style="margin:0 0 12px">Waiting for payment. Reference <b>${esc(ref)}</b>.</p>
      <ul>${itemsHtml}</ul>
      <p>
        <b>${esc(order.customer_name)}</b><br>
        ${esc(order.phone)}<br>
        ${order.email ? esc(order.email) + "<br>" : ""}
        ${esc(order.address)}
      </p>
      <p><a href="${origin}/admin/orders/${esc(order.id)}">Open this order in admin</a></p>
    </div>`;

  const res = await fetch("https://api.resend.com/emails", {
    method: "POST",
    headers: {
      Authorization: `Bearer ${apiKey}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      from: process.env.NOTIFY_FROM ?? "Thrift Drop <onboarding@resend.dev>",
      to: [to],
      subject: `New order ₦${total} from ${safeName}`,
      html,
    }),
  });

  if (!res.ok) {
    console.error("Resend error", res.status, await res.text());
  }

  return NextResponse.json({ ok: res.ok });
}