import { Suspense } from "react";
import Link from "next/link";
import { connection } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { deleteItem, toggleSold } from "./actions";

async function ItemsTable() {
  await connection();

  const supabase = await createClient();
  const { data: items, error } = await supabase
    .from("items")
    .select("id, name, category, department, size, price, is_sold, images")
    .order("created_at", { ascending: false });

  const { data: costs } = await supabase
    .from("item_costs")
    .select("item_id, cost_price");
  const costMap = new Map(
    (costs ?? []).map((c) => [c.item_id as string, Number(c.cost_price)])
  );

  return (
    <>
      {error && (
        <p className="mt-4 text-red-600">Could not load: {error.message}</p>
      )}

      {items && items.length === 0 && (
        <p className="mt-6 text-gray-700">No items yet. Add your first one.</p>
      )}

      <ul className="mt-6 space-y-3">
        {items?.map((item) => {
          const photo = item.images?.[0];
          const cost = costMap.get(item.id);
          const profit = cost === undefined ? null : Number(item.price) - cost;
          return (
            <li
              key={item.id}
              className="flex flex-wrap items-center gap-3 border-2 border-ink bg-white p-3 shadow-hard-sm"
            >
              <div className="h-16 w-16 shrink-0 overflow-hidden border-2 border-ink bg-gray-200">
                {photo && (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img src={photo} alt="" className="h-full w-full object-cover" />
                )}
              </div>

              <div className="min-w-40 flex-1">
                <p className="font-display text-lg uppercase leading-tight">
                  {item.name}
                </p>
                <p className="text-sm text-gray-700">
                  {item.department} · {item.category} · Size {item.size}
                </p>
                <p className="font-bold">
                  ₦{Number(item.price).toLocaleString()}
                </p>
                {profit === null ? (
                  <p className="text-xs text-gray-600">No cost price yet</p>
                ) : (
                  <p className="text-xs text-gray-700">
                    Cost ₦{cost!.toLocaleString()} ·{" "}
                    <span
                      className={`font-bold ${
                        profit >= 0 ? "text-green-700" : "text-red-600"
                      }`}
                    >
                      Profit ₦{profit.toLocaleString()}
                    </span>
                  </p>
                )}
              </div>

              <span
                className={`border-2 border-ink px-2 py-0.5 text-xs font-bold uppercase ${
                  item.is_sold ? "bg-[#FF4FA3]" : "bg-[#C6F432]"
                }`}
              >
                {item.is_sold ? "Sold" : "Available"}
              </span>

              <div className="flex items-center gap-2">
                <Link
                  href={`/admin/items/${item.id}/edit`}
                  className="border-2 border-ink bg-white px-3 py-1 text-sm font-bold"
                >
                  Edit
                </Link>
                <form action={toggleSold}>
                  <input type="hidden" name="id" value={item.id} />
                  <input type="hidden" name="is_sold" value={String(item.is_sold)} />
                  <button
                    type="submit"
                    className="border-2 border-ink bg-[#FFD400] px-3 py-1 text-sm font-bold"
                  >
                    {item.is_sold ? "Mark available" : "Mark sold"}
                  </button>
                </form>
                <form action={deleteItem}>
                  <input type="hidden" name="id" value={item.id} />
                  <button
                    type="submit"
                    className="border-2 border-ink bg-white px-3 py-1 text-sm font-bold text-red-600"
                  >
                    Delete
                  </button>
                </form>
              </div>
            </li>
          );
        })}
      </ul>
    </>
  );
}

export default function AdminItemsPage() {
  return (
    <main className="mx-auto max-w-5xl p-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h1 className="font-display text-4xl uppercase">Items</h1>
        <Link
          href="/admin/items/new"
          className="border-2 border-ink bg-ink px-4 py-2 text-sm font-bold uppercase text-lime shadow-hard-sm"
        >
          + Add item
        </Link>
      </div>

      <Suspense fallback={<p className="mt-6 text-gray-600">Loading items...</p>}>
        <ItemsTable />
      </Suspense>
    </main>
  );
}