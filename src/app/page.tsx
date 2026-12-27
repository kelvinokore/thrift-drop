import { Suspense } from "react";
import Link from "next/link";
import { connection } from "next/server";
import { createClient } from "@/lib/supabase/server";
import ItemCard, { type CardItem } from "@/components/ItemCard";
import ChannelTiles from "@/components/ChannelTiles";

const SELECT = "id, name, price, size, category, condition, is_sold, images";

function Row({
  title,
  href,
  items,
}: {
  title: string;
  href: string;
  items: CardItem[];
}) {
  return (
    <section className="mt-10">
      <div className="flex items-end justify-between">
        <h2 className="font-display text-3xl uppercase">{title}</h2>
        <Link href={href} className="text-sm font-semibold text-lime underline">
          See all
        </Link>
      </div>
      <ul className="row-scroll flex snap-x gap-4 overflow-x-auto px-2 py-4">
        {items.map((item) => (
          <ItemCard
            key={item.id}
            item={item}
            className="w-44 shrink-0 snap-start md:w-52"
          />
        ))}
      </ul>
    </section>
  );
}

async function Rows() {
  await connection();

  const supabase = await createClient();

  const fresh = await supabase
    .from("items")
    .select(SELECT)
    .order("is_sold", { ascending: true })
    .order("created_at", { ascending: false })
    .limit(8);

  const budget = await supabase
    .from("items")
    .select(SELECT)
    .eq("is_sold", false)
    .lte("price", 10000)
    .order("price", { ascending: true })
    .limit(8);

  if (fresh.error) {
    return (
      <p className="mt-10 text-red-500">
        Could not load items: {fresh.error.message}
      </p>
    );
  }

  const freshItems = (fresh.data ?? []) as CardItem[];
  const budgetItems = (budget.data ?? []) as CardItem[];

  return (
    <>
      <Row title="Fresh drops" href="/shop" items={freshItems} />
      {budgetItems.length > 0 && (
        <Row title="Under ₦10,000" href="/shop" items={budgetItems} />
      )}
    </>
  );
}

export default function Home() {
  return (
    <main className="mx-auto max-w-5xl px-4 pb-12 pt-6">
      <section className="relative overflow-hidden rounded-3xl border border-night-3 bg-[#1e1e1e] text-[#f2efe6]">
        <div
          aria-hidden="true"
          className="hero-zoom absolute inset-0 bg-cover bg-center"
          style={{ backgroundImage: "url(/hero.jpg)" }}
        />
        <div
          aria-hidden="true"
          className="absolute inset-0"
          style={{
            background:
              "linear-gradient(90deg, rgba(18,18,18,0.95) 0%, rgba(18,18,18,0.75) 45%, rgba(18,18,18,0.15) 100%)",
          }}
        />
        <div
          aria-hidden="true"
          className="blob-a pointer-events-none absolute -left-10 top-0 h-64 w-64 rounded-full bg-lime/20 blur-3xl"
        />
        <div
          aria-hidden="true"
          className="blob-b pointer-events-none absolute -bottom-16 left-1/3 h-56 w-56 rounded-full bg-white/10 blur-3xl"
        />

        <div
          aria-hidden="true"
          className="floaty absolute right-8 top-8 hidden rounded border-2 border-[#111111] bg-lime px-3 py-1 font-display text-xl uppercase text-ink md:block"
          style={{ "--r": "6deg" } as React.CSSProperties}
        >
          1 of 1
        </div>
        <div
          aria-hidden="true"
          className="floaty absolute bottom-10 right-28 hidden rounded border-2 border-[#111111] bg-[#FF4FA3] px-3 py-1 font-display text-xl uppercase text-ink md:block"
          style={
            { "--r": "-5deg", animationDelay: "-2s" } as React.CSSProperties
          }
        >
          E don go
        </div>

        <div className="relative px-6 py-14 md:px-12 md:py-24">
          <span className="rise rise-1 inline-block rounded-full bg-lime px-3 py-1 text-xs font-bold uppercase tracking-widest text-ink">
            Okrika, but make it clean
          </span>
          <h1 className="tv-glow mt-4 font-display text-5xl uppercase leading-none md:text-7xl">
            <span className="rise rise-2 block">Fits with</span>
            <span className="rise rise-3 block">
              a <span className="marker">story.</span>
            </span>
          </h1>
          <p className="rise rise-4 mt-4 max-w-md text-[#f2efe6]/85">
            Every piece is one of a kind. Once e go, e don go.
          </p>
          <div className="rise rise-4 mt-6">
            <Link
              href="/shop"
              className="tv-tile inline-block rounded-full bg-lime px-6 py-3 font-bold text-ink"
            >
              Shop all drops
            </Link>
          </div>
        </div>
      </section>

      <section className="mt-8">
        <h2 className="font-display text-3xl uppercase">Channels</h2>
        <ChannelTiles />
      </section>

      <Suspense fallback={<p className="mt-10 text-mist">Loading drops...</p>}>
        <Rows />
      </Suspense>
    </main>
  );
}