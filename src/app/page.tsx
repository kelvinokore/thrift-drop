import { Suspense } from "react";
import { createClient } from "@/lib/supabase/server";

async function ItemList() {
  const supabase = await createClient();
  const { data: items, error } = await supabase
    .from("items")
    .select("id, name, price, size, category, condition, is_sold")
    .order("created_at", { ascending: false });

  if (error) {
    return <p className="text-red-600">Could not load items: {error.message}</p>;
  }

  return (
    <ul className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
      {items?.map((item) => (
        <li key={item.id} className="rounded-xl border p-4">
          <h2 className="font-semibold">{item.name}</h2>
          <p className="text-sm text-gray-500">
            {item.category} · Size {item.size} · {item.condition.replace(/_/g, " ")}
          </p>
          <p className="mt-2 text-lg font-bold">₦{Number(item.price).toLocaleString()}</p>
          {item.is_sold && (
            <span className="mt-2 inline-block rounded bg-black px-2 py-1 text-xs text-white">
              Sold out
            </span>
          )}
        </li>
      ))}
    </ul>
  );
}

export default function Home() {
  return (
    <main className="mx-auto max-w-5xl p-6">
      <h1 className="text-3xl font-bold">Thrift Drop</h1>
      <p className="mt-1 text-gray-500">One-of-a-kind pieces. Once it's gone, it's gone.</p>
      <Suspense fallback={<p className="mt-6 text-gray-500">Loading items...</p>}>
        <ItemList />
      </Suspense>
    </main>
  );
}