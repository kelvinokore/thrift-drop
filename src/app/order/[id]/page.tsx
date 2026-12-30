import { Suspense } from "react";
import Link from "next/link";
import { notFound } from "next/navigation";
import { connection } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { PAYMENT } from "@/lib/shop-config";
import { adminDb } from "@/lib/payments";

type OrderData = {
  id: string;
  customer_name: string;
  phone: string;
  email: string | null;
  address: string;
  total: number | string;
  status: string;
  created_at: string;
  items: { name: string; price: number | string; image: string | null }[];
};

const STATUS_STYLE: Record<string, string> = {
  pending: "bg-[#FFD400] text-ink",
  confirmed: "bg-[#2B4BFF] text-white",
  shipped: "bg-[#8A4DFF] text-white",
  delivered: "bg-lime text-ink",
  cancelled: "bg-[#FF4FA3] text-ink",
};

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

type Props = {
  params: Promise<{ id: string }>;
  searchParams: Promise<{ pay?: string }>;
};

async function OrderDetails({ params, searchParams }: Props) {
  await connection();

  const { id } = await params;
  if (!UUID.test(id)) notFound();

  const supabase = await createClient();
  const { data, error } = await supabase.rpc("get_order", { p_order_id: id });

  if (error || !data) notFound();
  const order = data as OrderData;

  const { pay } = await searchParams;
  const { data: payment } = await adminDb()
    .from("orders")
    .select("payment_method, paid_at, needs_refund")
    .eq("id", id)
    .single();
  const byBank = payment?.payment_method === "bank_transfer";

  const ref = order.id.slice(0, 8).toUpperCase();
  const amount = Number(order.total).toLocaleString();
  const whatsappText = `Hi Thrift Drop, I have paid for order ${ref}. Name: ${order.customer_name}. Amount: ₦${amount}.`;
  const whatsappHref = `https://wa.me/${PAYMENT.whatsapp}?text=${encodeURIComponent(
    whatsappText
  )}`;

  return (
    <main className="mx-auto max-w-2xl p-4 md:p-6">
      <div className="rounded-2xl border border-lime bg-night-2 p-5">
        <h1 className="font-display text-4xl uppercase leading-none text-lime">
          {payment?.paid_at ? "Payment received ✓" : order.status === "cancelled" ? "Order cancelled" : "Order placed"}
        </h1>
        <p className="mt-2 text-bone/85">
          {payment?.needs_refund
            ? "Your payment arrived after this order was cancelled. We will refund you."
            : payment?.paid_at
              ? `Thank you, ${order.customer_name}. Your order is paid.`
              : order.status === "pending"
                ? `Thank you, ${order.customer_name}. Your pieces are reserved. Pay to confirm your order.`
                : `Order status: ${order.status}.`}
        </p>
      </div>

      {order.status === "pending" && !payment?.paid_at && (
        <div className="mt-4 space-y-3">
          {pay && pay !== "paid" && (
            <p className="rounded-lg border border-[#FF4FA3] p-3 font-semibold text-[#FF4FA3]">
              Payment not completed. You can try again or pay by bank transfer.
            </p>
          )}
          <a
            href={`/api/paystack/start?order=${order.id}`}
            className="block w-full rounded-full bg-lime p-3 text-center font-bold text-ink"
          >
            Pay ₦{amount} with Paystack
          </a>
          {!byBank && (
            <form action="/api/paystack/bank" method="post">
              <input type="hidden" name="order" value={order.id} />
              <button className="w-full rounded-full border border-night-3 p-3 font-bold">
                Pay by bank transfer instead
              </button>
            </form>
          )}
        </div>
      )}

      {order.status === "pending" && !payment?.paid_at && byBank && (
        <div className="mt-4 rounded-2xl border border-night-3 bg-night-2 p-5">
          <h2 className="font-display text-2xl uppercase">How to pay</h2>
          <dl className="mt-3 space-y-2 text-sm">
            <div className="flex justify-between gap-4">
              <dt className="text-mist">Bank</dt>
              <dd className="font-semibold">{PAYMENT.bankName}</dd>
            </div>
            <div className="flex justify-between gap-4">
              <dt className="text-mist">Account name</dt>
              <dd className="font-semibold">{PAYMENT.accountName}</dd>
            </div>
            <div className="flex justify-between gap-4">
              <dt className="text-mist">Account number</dt>
              <dd className="font-mono text-lg font-bold text-lime">
                {PAYMENT.accountNumber}
              </dd>
            </div>
            <div className="flex justify-between gap-4">
              <dt className="text-mist">Amount to send</dt>
              <dd className="text-lg font-bold text-lime">₦{amount}</dd>
            </div>
            <div className="flex justify-between gap-4">
              <dt className="text-mist">Narration / reference</dt>
              <dd className="font-mono font-bold">{ref}</dd>
            </div>
          </dl>

          <a
            href={whatsappHref}
            target="_blank"
            rel="noopener noreferrer"
            className="mt-5 block w-full rounded-full bg-lime p-3 text-center font-bold text-ink"
          >
            I have paid · send proof on WhatsApp
          </a>
          <p className="mt-3 text-xs text-mist">
            We confirm your order once the money reaches us. Unpaid orders may be
            released so someone else can buy the piece.
          </p>
        </div>
      )}

      <div className="mt-4 space-y-1 rounded-xl border border-night-3 bg-night-2 p-4 text-sm">
        <p className="break-all">
          <span className="text-mist">Order number:</span>{" "}
          <span className="font-mono">{order.id}</span>
        </p>
        <p>
          <span className="text-mist">Status:</span>{" "}
          <span
            className={`rounded px-2 py-0.5 text-xs font-bold uppercase ${
              STATUS_STYLE[order.status] ?? "bg-bone text-ink"
            }`}
          >
            {order.status}
          </span>
        </p>
        <p>
          <span className="text-mist">Phone:</span> {order.phone}
        </p>
        <p>
          <span className="text-mist">Delivery address:</span> {order.address}
        </p>
      </div>

      <ul className="mt-6 space-y-2">
        {order.items.map((item, i) => (
          <li
            key={i}
            className="flex items-center gap-3 rounded-xl border border-night-3 bg-night-2 p-3"
          >
            <div className="h-16 w-16 shrink-0 overflow-hidden rounded-lg bg-night-3">
              {item.image && (
                // eslint-disable-next-line @next/next/no-img-element
                <img src={item.image} alt="" className="h-full w-full object-cover" />
              )}
            </div>
            <span className="flex-1 font-semibold">{item.name}</span>
            <span className="font-bold text-lime">
              ₦{Number(item.price).toLocaleString()}
            </span>
          </li>
        ))}
      </ul>

      <div className="mt-6 flex items-center justify-between border-t border-night-3 pt-4">
        <span className="text-lg font-semibold">Total</span>
        <span className="text-2xl font-bold text-lime">₦{amount}</span>
      </div>

      <p className="mt-6 text-sm text-mist">
        Save this page&apos;s address to check on your order later. The status
        above updates when we confirm and ship it.
      </p>

      <Link
        href="/shop"
        className="mt-4 block w-full rounded-full border border-night-3 p-3 text-center font-bold hover:border-lime"
      >
        Keep shopping
      </Link>
    </main>
  );
}

export default function OrderPage({ params, searchParams }: Props) {
  return (
    <Suspense fallback={<p className="p-6 text-mist">Loading...</p>}>
      <OrderDetails params={params} searchParams={searchParams} />
    </Suspense>
  );
}