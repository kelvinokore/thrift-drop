import { Suspense } from "react";
import Link from "next/link";
import { notFound } from "next/navigation";
import { connection } from "next/server";
import { createClient } from "@/lib/supabase/server";
import AddToCartButton from "@/components/AddToCartButton";

const CHIP = "rounded-full border border-night-3 px-3 py-1 text-sm capitalize";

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
    <main className="mx-auto max-w-4xl p-4 md:p-6">
      <div className="flex items-center justify-between text-sm">
        <Link href="/shop" className="text-mist underline hover:text-lime">
          ← Back to shop
        </Link>
        <Link href="/cart" className="text-mist underline hover:text-lime">
          View cart
        </Link>
      </div>

      <div className="mt-4 grid gap-6 md:grid-cols-2">
        <div>
          <div className="relative aspect-square overflow-hidden rounded-2xl border border-night-3 bg-night-2">
            {mainPhoto ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img
                src={mainPhoto}
                alt={item.name}
                className={`h-full w-full object-cover ${
                  item.is_sold ? "opacity-40 grayscale" : ""
                }`}
              />
            ) : (
              <div className="flex h-full items-center justify-center text-sm text-mist">
                No photo yet
              </div>
            )}
            {item.is_sold && (
              <div className="absolute left-3 top-3 -rotate-6 rounded border border-lime bg-night px-3 py-1 text-center text-lime">
                <p className="font-display text-2xl uppercase leading-none">
                  Sold out
                </p>
                <p className="text-xs font-bold uppercase tracking-widest">
                  e don go
                </p>
              </div>
            )}
          </div>

          {photos.length > 1 && (
            <div className="mt-4 grid grid-cols-4 gap-2">
              {photos.map((url, i) => (
                <Link
                  key={url}
                  href={`/shop/${item.id}?photo=${i}`}
                  scroll={false}
                  className={`overflow-hidden rounded-lg border-2 ${
                    i === index ? "border-lime" : "border-night-3"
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
          <h1 className="font-display text-4xl uppercase leading-tight">
            {item.name}
          </h1>
          <p className="mt-3 text-3xl font-bold text-lime">
            ₦{Number(item.price).toLocaleString()}
          </p>

          <div className="mt-4 flex flex-wrap gap-2 font-semibold">
            <span className={CHIP}>{item.department}</span>
            <span className={CHIP}>{item.category}</span>
            <span className={CHIP}>Size {item.size}</span>
            <span className={CHIP}>{item.condition.replace(/_/g, " ")}</span>
            {item.brand && <span className={CHIP}>{item.brand}</span>}
          </div>

          {item.description && (
            <p className="mt-4 text-bone/80">{item.description}</p>
          )}

          <AddToCartButton itemId={item.id} isSold={item.is_sold} />

          <p className="mt-4 text-sm text-mist">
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
    <Suspense fallback={<p className="p-6 text-mist">Loading...</p>}>
      <ItemDetails params={params} searchParams={searchParams} />
    </Suspense>
  );
}