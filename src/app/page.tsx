import { Suspense } from "react";
import Link from "next/link";
import { connection } from "next/server";
import { createClient } from "@/lib/supabase/server";
import ItemCard from "@/components/ItemCard";
import { LogoFull } from "@/components/Logo";

const LANES = [
  { label: "Men", href: "/shop?department=men", color: "bg-[#2B4BFF] text-white" },
  { label: "Women", href: "/shop?department=women", color: "bg-[#FF4FA3] text-black" },
  { label: "Kids", href: "/shop?department=kids", color: "bg-[#FFD400] text-black" },
  { label: "Teens", href: "/shop?department=teens", color: "bg-[#8A4DFF] text-white" },
  { label: "Shoes", href: "/shop?category=Shoes", color: "bg-[#C6F432] text-black" },
  { label: "Underwear", href: "/shop?category=Underwear", color: "bg-white text-black" },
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
    return <p className="text-red-600">Could not load items: {error.message}</p>;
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
      <section
        className="border-4 border-ink bg-ink p-6 text-center md:p-10"
        style={{ boxShadow: "6px 6px 0 #C6F432" }}
      >
        <LogoFull variant="dark" className="mx-auto w-full max-w-md" />
        <p className="mx-auto mt-4 max-w-md text-base text-bone">
          Secondhand fits with a story. Every item is one of a kind. Once e go,
          e don go.
        </p>
        <Link
          href="/shop"
          className="mt-6 inline-block border-2 border-lime bg-lime px-6 py-3 font-bold uppercase tracking-wide text-ink"
        >
          Shop all drops
        </Link>
        <div
          className="mt-8 h-3"
          style={{
            background:
              "repeating-linear-gradient(90deg,#C6F432 0 24px,#111 24px 48px)",
            border: "2px solid #C6F432",
          }}
        />
      </section>

      <section className="mt-10">
        <h2 className="font-display text-3xl uppercase">Pick your lane</h2>
        <div className="mt-4 grid grid-cols-3 gap-4 md:grid-cols-6">
          {LANES.map((l) => (
            <Link
              key={l.label}
              href={l.href}
              className="group flex flex-col items-center"
            >
              <span
                className={`flex aspect-square w-full max-w-24 items-center justify-center rounded-full border-2 border-ink font-display text-base uppercase shadow-hard-sm transition-transform group-hover:-translate-y-1 ${l.color}`}
              >
                {l.label}
              </span>
            </Link>
          ))}
        </div>
      </section>

      <section className="mt-10">
        <div className="flex items-end justify-between">
          <h2 className="font-display text-3xl uppercase">Fresh drops</h2>
          <Link href="/shop" className="text-sm font-bold underline">
            See all
          </Link>
        </div>
        <div className="mt-4">
          <Suspense fallback={<p className="text-gray-600">Loading drops...</p>}>
            <FreshDrops />
          </Suspense>
        </div>
      </section>
    </main>
  );
}