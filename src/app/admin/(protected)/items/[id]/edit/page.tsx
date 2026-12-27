import { Suspense } from "react";
import Link from "next/link";
import { notFound } from "next/navigation";
import { connection } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { updateItem } from "../../actions";

async function EditItemForm({
  params,
  searchParams,
}: {
  params: Promise<{ id: string }>;
  searchParams: Promise<{ error?: string }>;
}) {
  await connection();

  const { id } = await params;
  const { error } = await searchParams;

  const supabase = await createClient();
  const { data: item } = await supabase
    .from("items")
    .select("*")
    .eq("id", id)
    .maybeSingle();

  if (!item) notFound();

  const { data: costRow } = await supabase
    .from("item_costs")
    .select("cost_price")
    .eq("item_id", id)
    .maybeSingle();

  const { data: rows } = await supabase.from("items").select("category");
  const categories = [...new Set((rows ?? []).map((r) => r.category))];

  const input = "w-full border-2 border-ink bg-white p-3";
  const photos: string[] = item.images ?? [];

  return (
    <main className="mx-auto max-w-xl p-6">
      <div className="flex items-center justify-between">
        <h1 className="font-display text-4xl uppercase">Edit item</h1>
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
        action={updateItem}
        className="mt-6 space-y-4 border-2 border-ink bg-white p-4 shadow-hard-sm"
      >
        <input type="hidden" name="id" value={item.id} />

        <input name="name" defaultValue={item.name} placeholder="Name" required className={input} />
        <textarea name="description" defaultValue={item.description ?? ""} placeholder="Description" rows={3} className={input} />

        <div className="grid grid-cols-2 gap-3">
          <input name="price" type="number" min="1" step="1" defaultValue={Number(item.price)} placeholder="Selling price in ₦" required className={input} />
          <input
            name="cost_price"
            type="number"
            min="0"
            step="1"
            defaultValue={costRow ? Number(costRow.cost_price) : ""}
            placeholder="Cost price in ₦ (private)"
            className={input}
          />
        </div>
        <p className="-mt-2 text-xs text-gray-700">
          The cost price is what you paid for the piece. Only admins can see it.
        </p>

        <input name="size" defaultValue={item.size} placeholder="Size" required className={input} />

        <select name="department" defaultValue={item.department ?? "unisex"} className={input}>
          <option value="men">Men</option>
          <option value="women">Women</option>
          <option value="kids">Kids</option>
          <option value="teens">Teens</option>
          <option value="unisex">Unisex</option>
        </select>

        <input name="category" list="category-list" defaultValue={item.category} placeholder="Category" required className={input} />
        <datalist id="category-list">
          {categories.map((c) => (
            <option key={c} value={c} />
          ))}
        </datalist>

        <select name="condition" defaultValue={item.condition} className={input}>
          <option value="new_with_tags">New with tags</option>
          <option value="like_new">Like new</option>
          <option value="good">Good</option>
          <option value="fair">Fair</option>
        </select>

        <input name="brand" defaultValue={item.brand ?? ""} placeholder="Brand (optional)" className={input} />

        {photos.length > 0 && (
          <div>
            <p className="mb-2 text-sm font-bold">
              Current photos (untick one to remove it)
            </p>
            <div className="grid grid-cols-4 gap-2">
              {photos.map((url) => (
                <label key={url} className="block text-center text-xs">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={url} alt="" className="aspect-square w-full border-2 border-ink object-cover" />
                  <input type="checkbox" name="keep" value={url} defaultChecked className="mt-1" />
                </label>
              ))}
            </div>
          </div>
        )}

        <div>
          <label className="mb-1 block text-sm font-bold">
            Add photos (up to 4 in total, each under 4 MB)
          </label>
          <input name="photos" type="file" accept="image/*" multiple className={input} />
        </div>

        <button
          type="submit"
          className="w-full border-2 border-ink bg-ink p-3 font-bold uppercase text-lime shadow-hard-sm"
        >
          Save changes
        </button>
      </form>
    </main>
  );
}

export default function EditItemPage({
  params,
  searchParams,
}: {
  params: Promise<{ id: string }>;
  searchParams: Promise<{ error?: string }>;
}) {
  return (
    <Suspense fallback={<p className="p-6">Loading...</p>}>
      <EditItemForm params={params} searchParams={searchParams} />
    </Suspense>
  );
}