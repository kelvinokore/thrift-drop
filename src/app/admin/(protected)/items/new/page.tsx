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

  const input = "w-full border-2 border-ink bg-white p-3";

  return (
    <main className="mx-auto max-w-xl p-6">
      <div className="flex items-center justify-between">
        <h1 className="font-display text-4xl uppercase">Add item</h1>
        <Link href="/admin/items" className="text-sm font-bold underline">
          Back to items
        </Link>
      </div>

      {error && (
        <p className="mt-4 border-2 border-ink bg-[#FF4FA3] p-3 font-bold">
          {error}
        </p>
      )}

      <form
        action={createItem}
        className="mt-6 space-y-4 border-2 border-ink bg-white p-4 shadow-hard-sm"
      >
        <input name="name" placeholder="Name (e.g. Vintage Denim Jacket)" required className={input} />
        <textarea name="description" placeholder="Description" rows={3} className={input} />

        <div className="grid grid-cols-2 gap-3">
          <input name="price" type="number" min="1" step="1" placeholder="Selling price in ₦" required className={input} />
          <input name="cost_price" type="number" min="0" step="1" placeholder="Cost price in ₦ (private)" className={input} />
        </div>
        <p className="-mt-2 text-xs text-gray-700">
          The cost price is what you paid for the piece. Only admins can see it.
        </p>

        <input name="size" placeholder="Size (e.g. M, 42, One size)" required className={input} />

        <select name="department" defaultValue="unisex" className={input}>
          <option value="men">Men</option>
          <option value="women">Women</option>
          <option value="kids">Kids</option>
          <option value="teens">Teens</option>
          <option value="unisex">Unisex</option>
        </select>

        <input name="category" list="category-list" placeholder="Category (type or pick, e.g. Shoes)" required className={input} />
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
          <label className="mb-1 block text-sm font-bold">
            Photos (up to 4, each under 4 MB)
          </label>
          <input name="photos" type="file" accept="image/*" multiple className={input} />
        </div>

        <button
          type="submit"
          className="w-full border-2 border-ink bg-ink p-3 font-bold uppercase text-lime shadow-hard-sm"
        >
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