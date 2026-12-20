import { Suspense } from "react";
import Link from "next/link";
import { connection } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { createItem } from "./actions";

async function NewItemForm({
  searchParams,
}: {
  searchParams: Promise<{ error?: string }>;
}) {
  await connection();

  const { error } = await searchParams;

  const supabase = await createClient();
  const { data: rows } = await supabase.from("items").select("category");
  const categories = [...new Set((rows ?? []).map((r) => r.category))];

  const input = "w-full rounded border border-gray-500 bg-transparent p-2";

  return (
    <main className="mx-auto max-w-xl p-6">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold">Add item</h1>
        <Link href="/admin/items" className="text-sm underline">
          Back to items
        </Link>
      </div>

      {error && <p className="mt-4 text-red-500">{error}</p>}

      <form action={createItem} className="mt-6 space-y-4">
        <input name="name" placeholder="Name (e.g. Vintage Denim Jacket)" required className={input} />
        <textarea name="description" placeholder="Description" rows={3} className={input} />
        <input name="price" type="number" min="1" step="1" placeholder="Price in ₦" required className={input} />
        <input name="size" placeholder="Size (e.g. M, 42, One size)" required className={input} />

        <input name="category" list="category-list" placeholder="Category (type or pick)" required className={input} />
        <datalist id="category-list">
          {categories.map((c) => (
            <option key={c} value={c} />
          ))}
        </datalist>

        <select name="condition" defaultValue="good" className={input}>
          <option value="new_with_tags">New with tags</option>
          <option value="like_new">Like new</option>
          <option value="good">Good</option>
          <option value="fair">Fair</option>
        </select>

        <input name="brand" placeholder="Brand (optional)" className={input} />

        <div>
          <label className="mb-1 block text-sm text-gray-400">
            Photos (up to 4, each under 4 MB)
          </label>
          <input
            name="photos"
            type="file"
            accept="image/*"
            multiple
            className={input}
          />
        </div>

        <button type="submit" className="w-full rounded bg-white p-2 font-semibold text-black">
          Save item
        </button>
      </form>
    </main>
  );
}

export default function NewItemPage({
  searchParams,
}: {
  searchParams: Promise<{ error?: string }>;
}) {
  return (
    <Suspense fallback={<p className="p-6">Loading...</p>}>
      <NewItemForm searchParams={searchParams} />
    </Suspense>
  );
}