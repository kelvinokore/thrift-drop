import { Suspense } from "react";
import Link from "next/link";
import { notFound } from "next/navigation";
import { connection } from "next/server";
import { createClient } from "@/lib/supabase/server";
import AddToCartButton from "@/components/AddToCartButton";

async function ItemDetails({
  params,
  searchParams,
}: {
  params: Promise<{ id: string }>;
  searchParams: Promise<{ photo?: string }>;
}) {
  await connection();

  const { id } = await params;
  const { photo } = await searchParams;

  const supabase = await createClient();
  const { data: item } = await supabase
    .from("items")
    .select("*")
    .eq("id", id)
    .maybeSingle();

  if (!item) notFound();

  const photos: string[] = item.images ?? [];
  const index = Math.min(
    Math.max(Number(photo) || 0, 0),
    Math.max(photos.length - 1, 0)
  );
  const mainPhoto = photos[index];

  return (
    <main className="mx-auto max-w-4xl p-6">
      <div className="flex items-center justify-between">
        <Link href="/shop" className="text-sm underline">
          ← Back to shop
        </Link>
        <Link href="/cart" className="text-sm underline">
          View cart
        </Link>
      </div>

      <div className="mt-4 grid gap-6 md:grid-cols-2">
        <div>
          <div className="relative aspect-square overflow-hidden rounded-xl border bg-gray-800">
            {mainPhoto ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img
                src={mainPhoto}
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
              <span className="absolute left-3 top-3 rounded bg-black px-3 py-1 text-sm font-bold text-white">
                SOLD OUT
              </span>
            )}
          </div>

          {photos.length > 1 && (
            <div className="mt-3 grid grid-cols-4 gap-2">
              {photos.map((url, i) => (
                <Link
                  key={url}
                  href={`/shop/${item.id}?photo=${i}`}
                  scroll={false}
                  className={`overflow-hidden rounded border ${
                    i === index ? "border-white" : "border-gray-700"
                  }`}
                >
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={url}
                    alt=""
                    className="aspect-square w-full object-cover"
                  />
                </Link>
              ))}
            </div>
          )}
        </div>

        <div>
          <h1 className="text-2xl font-bold">{item.name}</h1>
          <p className="mt-2 text-3xl font-bold">
            ₦{Number(item.price).toLocaleString()}
          </p>

          <dl className="mt-4 space-y-1 text-sm">
            <div className="flex gap-2">
              <dt className="text-gray-400">Category:</dt>
              <dd>{item.category}</dd>
            </div>
            <div className="flex gap-2">
              <dt className="text-gray-400">Size:</dt>
              <dd>{item.size}</dd>
            </div>
            <div className="flex gap-2">
              <dt className="text-gray-400">Condition:</dt>
              <dd>{item.condition.replace(/_/g, " ")}</dd>
            </div>
            {item.brand && (
              <div className="flex gap-2">
                <dt className="text-gray-400">Brand:</dt>
                <dd>{item.brand}</dd>
              </div>
            )}
          </dl>

          {item.description && (
            <p className="mt-4 text-gray-300">{item.description}</p>
          )}

          <AddToCartButton itemId={item.id} isSold={item.is_sold} />

          <p className="mt-4 text-sm text-gray-400">
            {item.is_sold
              ? "This piece has found its owner. It is sold out."
              : "One of a kind. Once it's gone, it's gone."}
          </p>
        </div>
      </div>
    </main>
  );
}

export default function ItemPage({
  params,
  searchParams,
}: {
  params: Promise<{ id: string }>;
  searchParams: Promise<{ photo?: string }>;
}) {
  return (
    <Suspense fallback={<p className="p-6">Loading...</p>}>
      <ItemDetails params={params} searchParams={searchParams} />
    </Suspense>
  );
}