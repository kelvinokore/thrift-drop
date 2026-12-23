import { Suspense } from "react";
import Link from "next/link";
import { notFound } from "next/navigation";
import { connection } from "next/server";
import { createClient } from "@/lib/supabase/server";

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
  pending: "bg-[#FFD400]",
  confirmed: "bg-[#2B4BFF] text-white",
  shipped: "bg-[#8A4DFF] text-white",
  delivered: "bg-[#C6F432]",
  cancelled: "bg-[#FF4FA3]",
};

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

async function OrderDetails({ params }: { params: Promise<{ id: string }> }) {
  await connection();

  const { id } = await params;
  if (!UUID.test(id)) notFound();

  const supabase = await createClient();
  const { data, error } = await supabase.rpc("get_order", { p_order_id: id });

  if (error || !data) notFound();
  const order = data as OrderData;

  return (
    <main className="mx-auto max-w-2xl p-4 md:p-6">
      <div className="border-4 border-ink bg-lime p-5 shadow-hard">
        <h1 className="font-display text-4xl uppercase leading-none">
          Order placed ✓
        </h1>
        <p className="mt-2">
          Thank you, {order.customer_name}. We will contact you on {order.phone}{" "}
          to arrange payment and delivery.
        </p>
      </div>

      <div className="mt-4 space-y-1 border-2 border-ink bg-white p-4 text-sm">
        <p className="break-all">
          <span className="text-gray-600">Order number:</span>{" "}
          <span className="font-mono">{order.id}</span>
        </p>
        <p>
          <span className="text-gray-600">Status:</span>{" "}
          <span
            className={`border-2 border-ink px-2 py-0.5 text-xs font-bold uppercase ${
              STATUS_STYLE[order.status] ?? "bg-white"
            }`}
          >
            {order.status}
          </span>
        </p>
        <p>
          <span className="text-gray-600">Delivery address:</span> {order.address}
        </p>
      </div>

      <ul className="mt-6 space-y-2">
        {order.items.map((item, i) => (
          <li
            key={i}
            className="flex items-center gap-3 border-2 border-ink bg-white p-3"
          >
            <div className="h-16 w-16 shrink-0 overflow-hidden border-2 border-ink bg-gray-200">
              {item.image && (
                // eslint-disable-next-line @next/next/no-img-element
                <img src={item.image} alt="" className="h-full w-full object-cover" />
              )}
            </div>
            <span className="flex-1 font-display text-lg uppercase">
              {item.name}
            </span>
            <span className="font-bold">
              ₦{Number(item.price).toLocaleString()}
            </span>
          </li>
        ))}
      </ul>

      <div className="mt-6 flex items-center justify-between border-t-4 border-ink pt-4">
        <span className="text-lg font-bold uppercase">Total</span>
        <span className="border-2 border-ink bg-lime px-3 py-1 text-2xl font-bold">
          ₦{Number(order.total).toLocaleString()}
        </span>
      </div>

      <p className="mt-6 text-sm text-gray-700">
        Save this page&apos;s address to check on your order later.
      </p>

      <Link
        href="/shop"
        className="mt-4 block w-full border-2 border-ink bg-ink p-3 text-center font-bold uppercase text-lime shadow-hard-sm"
      >
        Keep shopping
      </Link>
    </main>
  );
}

export default function OrderPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  return (
    <Suspense fallback={<p className="p-6">Loading...</p>}>
      <OrderDetails params={params} />
    </Suspense>
  );
}