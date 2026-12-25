import { Suspense } from "react";
import Link from "next/link";
import { connection } from "next/server";
import { createClient } from "@/lib/supabase/server";
import ItemCard from "@/components/ItemCard";

const LANES = [
  { label: "Men", href: "/shop?department=men", img: "/lanes/men.jpg" },
  { label: "Women", href: "/shop?department=women", img: "/lanes/women.jpg" },
  { label: "Kids", href: "/shop?department=kids", img: "/lanes/kids.jpg" },
  { label: "Teens", href: "/shop?department=teens", img: "/lanes/teens.jpg" },
  { label: "Shoes", href: "/shop?category=Shoes", img: "/lanes/shoes.jpg" },
  { label: "Underwear", href: "/shop?category=Underwear", img: "/lanes/underwear.jpg" },
];

async function FreshDrops() {
  await connection();

  const supabase = await createClient();
  const { data: items, error } = await supabase
    .from("items")
    .select("id, name, price, size, category, condition, is_sold, images")
    .order("is_sold", { ascending: true })
    .order("created_at", { ascending: false })
    .limit(6);

  if (error) {
    return <p className="text-red-400">Could not load items: {error.message}</p>;
  }

  return (
    <ul className="grid grid-cols-2 gap-4 lg:grid-cols-3">
      {items?.map((item) => (
        <ItemCard key={item.id} item={item} />
      ))}
    </ul>
  );
}

export default function Home() {
  return (
    <main className="mx-auto max-w-5xl px-4 pb-12 pt-6">
      <section className="relative overflow-hidden rounded-3xl border border-night-3 bg-night-2">
        <div
          aria-hidden="true"
          className="absolute inset-0 bg-cover bg-center"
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

        <div className="relative px-6 py-14 md:px-12 md:py-24">
          <p className="text-xs font-bold uppercase tracking-widest text-lime">
            Okrika, but make it clean
          </p>
          <h1 className="mt-3 font-display text-5xl uppercase leading-none md:text-7xl">
            Fits with
            <br />a story.
          </h1>
          <p className="mt-4 max-w-md text-bone/85">
            Every piece is one of a kind. Once e go, e don go.
          </p>
          <Link
            href="/shop"
            className="mt-6 inline-block rounded-full bg-lime px-6 py-3 font-bold text-ink"
          >
            Shop all drops
          </Link>
        </div>
      </section>

      <section className="mt-10">
        <h2 className="font-display text-3xl uppercase">Pick your lane</h2>
        <div className="mt-4 grid grid-cols-3 gap-4 md:grid-cols-6">
          {LANES.map((l) => (
            <Link
              key={l.label}
              href={l.href}
              className="group flex flex-col items-center gap-2"
            >
              <span
                className="aspect-square w-full max-w-24 rounded-full border border-night-3 bg-night-2 bg-cover bg-center transition group-hover:border-lime"
                style={{ backgroundImage: `url(${l.img})` }}
              />
              <span className="text-sm font-semibold">{l.label}</span>
            </Link>
          ))}
        </div>
      </section>

      <section className="mt-10">
        <div className="flex items-end justify-between">
          <h2 className="font-display text-3xl uppercase">Fresh drops</h2>
          <Link href="/shop" className="text-sm font-semibold text-lime underline">
            See all
          </Link>
        </div>
        <div className="mt-4">
          <Suspense fallback={<p className="text-mist">Loading drops...</p>}>
            <FreshDrops />
          </Suspense>
        </div>
      </section>
    </main>
  );
}