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

  const { data: rows } = await supabase.from("items").select("category");
  const categories = [...new Set((rows ?? []).map((r) => r.category))];

  const input = "w-full rounded border border-gray-500 bg-transparent p-2";
  const photos: string[] = item.images ?? [];

  return (
    <main className="mx-auto max-w-xl p-6">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold">Edit item</h1>
        <Link href="/admin/items" className="text-sm underline">
          Back to items
        </Link>
      </div>

      {error && <p className="mt-4 text-red-500">{error}</p>}

      <form action={updateItem} className="mt-6 space-y-4">
        <input type="hidden" name="id" value={item.id} />

        <input name="name" defaultValue={item.name} placeholder="Name" required className={input} />
        <textarea name="description" defaultValue={item.description ?? ""} placeholder="Description" rows={3} className={input} />
        <input name="price" type="number" min="1" step="1" defaultValue={Number(item.price)} placeholder="Price in ₦" required className={input} />
        <input name="size" defaultValue={item.size} placeholder="Size" required className={input} />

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
            <p className="mb-2 text-sm text-gray-400">
              Current photos (untick one to remove it)
            </p>
            <div className="grid grid-cols-4 gap-2">
              {photos.map((url) => (
                <label key={url} className="block text-center text-xs">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={url} alt="" className="aspect-square w-full rounded object-cover" />
                  <input type="checkbox" name="keep" value={url} defaultChecked className="mt-1" />
                </label>
              ))}
            </div>
          </div>
        )}

        <div>
          <label className="mb-1 block text-sm text-gray-400">
            Add photos (up to 4 in total, each under 4 MB)
          </label>
          <input name="photos" type="file" accept="image/*" multiple className={input} />
        </div>

        <button type="submit" className="w-full rounded bg-white p-2 font-semibold text-black">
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