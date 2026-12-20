import { Suspense } from "react";
import Link from "next/link";
import { connection } from "next/server";
import { createClient } from "@/lib/supabase/server";

async function ItemList() {
  await connection();

  const supabase = await createClient();
  const { data: items, error } = await supabase
    .from("items")
    .select("id, name, price, size, category, condition, is_sold, images")
    .order("is_sold", { ascending: true })
    .order("created_at", { ascending: false });

  if (error) {
    return <p className="text-red-600">Could not load items: {error.message}</p>;
  }

  return (
    <ul className="mt-6 grid grid-cols-2 gap-4 lg:grid-cols-3">
      {items?.map((item) => {
        const photo = item.images?.[0];
        return (
          <li key={item.id} className="overflow-hidden rounded-xl border">
            <div className="relative aspect-square bg-gray-800">
              {photo ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img
                  src={photo}
                  alt={item.name}
                  className={`h-full w-full object-cover ${
                    item.is_sold ? "opacity-50" : ""
                  }`}
                />
              ) : (
                <div className="flex h-full items-center justify-center text-sm text-gray-500">
                  No photo yet
                </div>
              )}
              {item.is_sold && (
                <span className="absolute left-2 top-2 rounded bg-black px-2 py-1 text-xs font-bold text-white">
                  SOLD OUT
                </span>
              )}
            </div>
            <div className="p-3">
              <h2 className="font-semibold">{item.name}</h2>
              <p className="text-sm text-gray-500">
                {item.category} · Size {item.size} ·{" "}
                {item.condition.replace(/_/g, " ")}
              </p>
              <p className="mt-2 text-lg font-bold">
                ₦{Number(item.price).toLocaleString()}
              </p>
            </div>
          </li>
        );
      })}
    </ul>
  );
}

export default function Home() {
  return (
    <main className="mx-auto max-w-5xl p-6">
      <div className="flex items-center justify-between">
        <h1 className="text-3xl font-bold">Thrift Drop</h1>
        <Link
          href="/shop"
          className="rounded bg-white px-4 py-2 text-sm font-semibold text-black"
        >
          Shop all
        </Link>
      </div>
      <p className="mt-1 text-gray-500">
        One-of-a-kind pieces. Once it&apos;s gone, it&apos;s gone.
      </p>
      <Suspense
        fallback={<p className="mt-6 text-gray-500">Loading items...</p>}
      >
        <ItemList />
      </Suspense>
    </main>
  );
}