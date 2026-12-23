import { Suspense } from "react";
import Link from "next/link";
import { notFound } from "next/navigation";
import { connection } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { updateOrderStatus } from "../actions";

const STATUSES = ["pending", "confirmed", "shipped", "delivered", "cancelled"];
const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

const STATUS_STYLE: Record<string, string> = {
  pending: "bg-[#FFD400]",
  confirmed: "bg-[#2B4BFF] text-white",
  shipped: "bg-[#8A4DFF] text-white",
  delivered: "bg-[#C6F432]",
  cancelled: "bg-[#FF4FA3]",
};

async function OrderDetail({
  params,
  searchParams,
}: {
  params: Promise<{ id: string }>;
  searchParams: Promise<{ error?: string; saved?: string }>;
}) {
  await connection();

  const { id } = await params;
  const { error, saved } = await searchParams;
  if (!UUID.test(id)) notFound();

  const supabase = await createClient();

  const { data: order } = await supabase
    .from("orders")
    .select("*")
    .eq("id", id)
    .maybeSingle();
  if (!order) notFound();

  const { data: lines } = await supabase
    .from("order_items")
    .select("item_id, price_at_purchase")
    .eq("order_id", id);

  const itemIds = (lines ?? [])
    .map((l) => l.item_id)
    .filter((x): x is string => !!x);

  const { data: itemRows } = itemIds.length
    ? await supabase.from("items").select("id, name, images").in("id", itemIds)
    : { data: [] as { id: string; name: string; images: string[] | null }[] };

  const rows = (lines ?? []).map((l) => {
    const item = itemRows?.find((i) => i.id === l.item_id);
    return {
      name: item?.name ?? "Removed item",
      image: item?.images?.[0] ?? null,
      price: l.price_at_purchase,
    };
  });

  const input = "w-full border-2 border-ink bg-white p-3";

  return (
    <main className="mx-auto max-w-2xl p-6">
      <div className="flex items-center justify-between">
        <h1 className="font-display text-4xl uppercase">Order</h1>
        <Link href="/admin/orders" className="text-sm font-bold underline">
          Back to orders
        </Link>
      </div>

      {saved && (
        <p className="mt-4 border-2 border-ink bg-lime p-3 font-bold">
          Status updated.
        </p>
      )}
      {error && (
        <p className="mt-4 border-2 border-ink bg-[#FF4FA3] p-3 font-bold">
          {error}
        </p>
      )}

      <div className="mt-4 space-y-1 border-2 border-ink bg-white p-4 text-sm shadow-hard-sm">
        <p className="break-all">
          <span className="text-gray-600">Order number:</span>{" "}
          <span className="font-mono">{order.id}</span>
        </p>
        <p>
          <span className="text-gray-600">Placed:</span>{" "}
          {new Date(order.created_at).toLocaleString("en-GB")}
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
          <span className="text-gray-600">Customer:</span> {order.customer_name}
        </p>
        <p>
          <span className="text-gray-600">Phone:</span> {order.phone}
        </p>
        {order.email && (
          <p>
            <span className="text-gray-600">Email:</span> {order.email}
          </p>
        )}
        <p>
          <span className="text-gray-600">Address:</span> {order.address}
        </p>
      </div>

      <ul className="mt-6 space-y-2">
        {rows.map((r, i) => (
          <li
            key={i}
            className="flex items-center gap-3 border-2 border-ink bg-white p-3"
          >
            <div className="h-16 w-16 shrink-0 overflow-hidden border-2 border-ink bg-gray-200">
              {r.image && (
                // eslint-disable-next-line @next/next/no-img-element
                <img src={r.image} alt="" className="h-full w-full object-cover" />
              )}
            </div>
            <span className="flex-1 font-display text-lg uppercase">
              {r.name}
            </span>
            <span className="font-bold">
              ₦{Number(r.price).toLocaleString()}
            </span>
          </li>
        ))}
      </ul>

      <div className="mt-4 flex items-center justify-between border-t-4 border-ink pt-4">
        <span className="text-lg font-bold uppercase">Total</span>
        <span className="border-2 border-ink bg-lime px-3 py-1 text-2xl font-bold">
          ₦{Number(order.total).toLocaleString()}
        </span>
      </div>

      <form
        action={updateOrderStatus}
        className="mt-6 space-y-3 border-2 border-ink bg-white p-4 shadow-hard-sm"
      >
        <input type="hidden" name="id" value={order.id} />
        <label className="block text-sm font-bold">Change order status</label>
        <select name="status" defaultValue={order.status} className={input}>
          {STATUSES.map((s) => (
            <option key={s} value={s}>
              {s}
            </option>
          ))}
        </select>
        <button
          type="submit"
          className="w-full border-2 border-ink bg-ink p-3 font-bold uppercase text-lime shadow-hard-sm"
        >
          Update status
        </button>
        <p className="text-sm text-gray-700">
          Choosing <strong>cancelled</strong> puts the items back on sale. A
          cancelled order can&apos;t be reopened.
        </p>
      </form>
    </main>
  );
}

export default function AdminOrderPage({
  params,
  searchParams,
}: {
  params: Promise<{ id: string }>;
  searchParams: Promise<{ error?: string; saved?: string }>;
}) {
  return (
    <Suspense fallback={<p className="p-6">Loading...</p>}>
      <OrderDetail params={params} searchParams={searchParams} />
    </Suspense>
  );
}