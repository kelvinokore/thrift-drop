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
    .select("id, name, category, size, price, is_sold")
    .order("created_at", { ascending: false });

  return (
    <>
      {error && (
        <p className="mt-4 text-red-500">Could not load: {error.message}</p>
      )}

      <div className="mt-6 overflow-x-auto">
        <table className="w-full text-left text-sm">
          <thead className="border-b border-gray-600 text-gray-400">
            <tr>
              <th className="py-2 pr-4">Name</th>
              <th className="py-2 pr-4">Category</th>
              <th className="py-2 pr-4">Size</th>
              <th className="py-2 pr-4">Price</th>
              <th className="py-2 pr-4">Status</th>
              <th className="py-2 pr-4"></th>
              <th className="py-2 pr-4"></th>
              <th className="py-2"></th>
            </tr>
          </thead>
          <tbody>
            {items?.map((item) => (
              <tr key={item.id} className="border-b border-gray-800">
                <td className="py-3 pr-4 font-medium">{item.name}</td>
                <td className="py-3 pr-4">{item.category}</td>
                <td className="py-3 pr-4">{item.size}</td>
                <td className="py-3 pr-4">
                  ₦{Number(item.price).toLocaleString()}
                </td>
                <td className="py-3 pr-4">
                  {item.is_sold ? "Sold" : "Available"}
                </td>
                <td className="py-3 pr-4">
                  <Link
                    href={`/admin/items/${item.id}/edit`}
                    className="text-sm underline"
                  >
                    Edit
                  </Link>
                </td>
                <td className="py-3 pr-4">
                  <form action={toggleSold}>
                    <input type="hidden" name="id" value={item.id} />
                    <input
                      type="hidden"
                      name="is_sold"
                      value={String(item.is_sold)}
                    />
                    <button type="submit" className="text-sm underline">
                      {item.is_sold ? "Mark available" : "Mark sold"}
                    </button>
                  </form>
                </td>
                <td className="py-3">
                  <form action={deleteItem}>
                    <input type="hidden" name="id" value={item.id} />
                    <button
                      type="submit"
                      className="text-sm text-red-500 underline"
                    >
                      Delete
                    </button>
                  </form>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </>
  );
}

export default function AdminItemsPage() {
  return (
    <main className="mx-auto max-w-4xl p-6">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold">Items</h1>
        <div className="flex items-center gap-4">
          <Link
            href="/admin/items/new"
            className="rounded bg-white px-3 py-1 text-sm font-semibold text-black"
          >
            + Add item
          </Link>
          <Link href="/admin" className="text-sm underline">
            Back to dashboard
          </Link>
        </div>
      </div>

      <Suspense fallback={<p className="mt-6">Loading items...</p>}>
        <ItemsTable />
      </Suspense>
    </main>
  );
}