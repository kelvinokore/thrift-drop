import { Suspense } from "react";
import Link from "next/link";
import { connection } from "next/server";
import { createClient } from "@/lib/supabase/server";

const PAID = ["confirmed", "shipped", "delivered"];

const naira = (n: number) => `₦${n.toLocaleString()}`;

async function Stats() {
  await connection();

  const supabase = await createClient();
  const [available, sold, pending, orders] = await Promise.all([
    supabase.from("items").select("id", { count: "exact", head: true }).eq("is_sold", false),
    supabase.from("items").select("id", { count: "exact", head: true }).eq("is_sold", true),
    supabase.from("orders").select("id", { count: "exact", head: true }).eq("status", "pending"),
    supabase.from("orders").select("id", { count: "exact", head: true }),
  ]);

  const cards = [
    { label: "Available items", value: available.count ?? 0, color: "bg-[#C6F432]", href: "/admin/items" },
    { label: "Sold items", value: sold.count ?? 0, color: "bg-[#FF4FA3]", href: "/admin/items" },
    { label: "Pending orders", value: pending.count ?? 0, color: "bg-[#FFD400]", href: "/admin/orders" },
    { label: "All orders", value: orders.count ?? 0, color: "bg-[#2B4BFF] text-white", href: "/admin/orders" },
  ];

  return (
    <div className="mt-6 grid grid-cols-2 gap-4 md:grid-cols-4">
      {cards.map((c) => (
        <Link
          key={c.label}
          href={c.href}
          className={`border-2 border-ink p-4 shadow-hard-sm transition-transform hover:-translate-y-1 ${c.color}`}
        >
          <p className="font-display text-5xl leading-none">{c.value}</p>
          <p className="mt-2 text-sm font-bold">{c.label}</p>
        </Link>
      ))}
    </div>
  );
}

async function Money() {
  await connection();

  const supabase = await createClient();

  // Paid orders only: confirmed, shipped or delivered
  const { data: paidOrders } = await supabase
    .from("orders")
    .select("id")
    .in("status", PAID);
  const orderIds = (paidOrders ?? []).map((o) => o.id as string);

  let lines: { item_id: string | null; price_at_purchase: number | string }[] = [];
  if (orderIds.length > 0) {
    const { data } = await supabase
      .from("order_items")
      .select("item_id, price_at_purchase")
      .in("order_id", orderIds);
    lines = data ?? [];
  }

  const { data: costs } = await supabase
    .from("item_costs")
    .select("item_id, cost_price");
  const costMap = new Map(
    (costs ?? []).map((c) => [c.item_id as string, Number(c.cost_price)])
  );

  let revenue = 0;
  let profit = 0;
  let missing = 0;
  for (const line of lines) {
    const price = Number(line.price_at_purchase);
    revenue += price;
    const cost = line.item_id ? costMap.get(line.item_id) : undefined;
    if (cost === undefined) missing += 1;
    else profit += price - cost;
  }

  // Profit still sitting on the shelf
  const { data: unsold } = await supabase
    .from("items")
    .select("id, price")
    .eq("is_sold", false);
  let potential = 0;
  for (const item of unsold ?? []) {
    const cost = costMap.get(item.id as string);
    if (cost !== undefined) potential += Number(item.price) - cost;
  }

  const cards = [
    { label: "Revenue (paid orders)", value: naira(revenue), color: "bg-[#FFD400]" },
    { label: "Profit (paid orders)", value: naira(profit), color: "bg-[#C6F432]" },
    { label: "Profit on the shelf", value: naira(potential), color: "bg-white" },
  ];

  return (
    <>
      <div className="mt-4 grid grid-cols-1 gap-4 md:grid-cols-3">
        {cards.map((c) => (
          <div
            key={c.label}
            className={`border-2 border-ink p-4 shadow-hard-sm ${c.color}`}
          >
            <p className="font-display text-3xl leading-none">{c.value}</p>
            <p className="mt-2 text-sm font-bold">{c.label}</p>
          </div>
        ))}
      </div>
      {missing > 0 && (
        <p className="mt-3 text-sm text-gray-700">
          {missing} sold {missing === 1 ? "piece has" : "pieces have"} no cost
          price yet, so {missing === 1 ? "its" : "their"} profit is not counted.
          Add costs by editing the items.
        </p>
      )}
    </>
  );
}

export default function AdminHomePage() {
  return (
    <main className="mx-auto max-w-5xl p-6">
      <h1 className="font-display text-4xl uppercase">Dashboard</h1>
      <p className="mt-1 text-gray-700">You are logged in as an admin.</p>

      <Suspense fallback={<p className="mt-6 text-gray-600">Loading numbers...</p>}>
        <Stats />
      </Suspense>

      <h2 className="mt-10 font-display text-2xl uppercase">Money</h2>
      <Suspense fallback={<p className="mt-4 text-gray-600">Counting...</p>}>
        <Money />
      </Suspense>

      <div className="mt-8 flex flex-wrap gap-3">
        <Link
          href="/admin/items/new"
          className="border-2 border-ink bg-ink px-5 py-3 font-bold uppercase text-lime shadow-hard-sm"
        >
          + Add item
        </Link>
        <Link
          href="/admin/orders"
          className="border-2 border-ink bg-white px-5 py-3 font-bold uppercase shadow-hard-sm"
        >
          View orders
        </Link>
      </div>
    </main>
  );
}