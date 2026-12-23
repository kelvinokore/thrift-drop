import { Suspense } from "react";
import Link from "next/link";
import { connection } from "next/server";
import { createClient } from "@/lib/supabase/server";

const STATUS_STYLE: Record<string, string> = {
  pending: "bg-[#FFD400]",
  confirmed: "bg-[#2B4BFF] text-white",
  shipped: "bg-[#8A4DFF] text-white",
  delivered: "bg-[#C6F432]",
  cancelled: "bg-[#FF4FA3]",
};

async function OrdersList() {
  await connection();

  const supabase = await createClient();
  const { data: orders, error } = await supabase
    .from("orders")
    .select("id, customer_name, phone, total, status, created_at")
    .order("created_at", { ascending: false });

  return (
    <>
      {error && (
        <p className="mt-4 text-red-600">Could not load: {error.message}</p>
      )}

      {orders && orders.length === 0 && (
        <p className="mt-6 text-gray-700">No orders yet.</p>
      )}

      <ul className="mt-6 space-y-3">
        {orders?.map((o) => (
          <li
            key={o.id}
            className="flex flex-wrap items-center gap-3 border-2 border-ink bg-white p-3 shadow-hard-sm"
          >
            <div className="min-w-40 flex-1">
              <p className="font-display text-lg uppercase leading-tight">
                {o.customer_name}
              </p>
              <p className="text-sm text-gray-700">
                {o.phone} ·{" "}
                {new Date(o.created_at).toLocaleDateString("en-GB", {
                  day: "numeric",
                  month: "short",
                  year: "numeric",
                })}
              </p>
            </div>
            <p className="font-bold">₦{Number(o.total).toLocaleString()}</p>
            <span
              className={`border-2 border-ink px-2 py-0.5 text-xs font-bold uppercase ${
                STATUS_STYLE[o.status] ?? "bg-white"
              }`}
            >
              {o.status}
            </span>
            <Link
              href={`/admin/orders/${o.id}`}
              className="border-2 border-ink bg-white px-3 py-1 text-sm font-bold"
            >
              View
            </Link>
          </li>
        ))}
      </ul>
    </>
  );
}

export default function AdminOrdersPage() {
  return (
    <main className="mx-auto max-w-5xl p-6">
      <h1 className="font-display text-4xl uppercase">Orders</h1>
      <Suspense fallback={<p className="mt-6 text-gray-600">Loading orders...</p>}>
        <OrdersList />
      </Suspense>
    </main>
  );
}