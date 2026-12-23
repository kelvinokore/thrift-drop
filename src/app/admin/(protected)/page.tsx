import { Suspense } from "react";
import Link from "next/link";
import { connection } from "next/server";
import { createClient } from "@/lib/supabase/server";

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

export default function AdminHomePage() {
  return (
    <main className="mx-auto max-w-5xl p-6">
      <h1 className="font-display text-4xl uppercase">Dashboard</h1>
      <p className="mt-1 text-gray-700">You are logged in as an admin.</p>

      <Suspense fallback={<p className="mt-6 text-gray-600">Loading numbers...</p>}>
        <Stats />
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