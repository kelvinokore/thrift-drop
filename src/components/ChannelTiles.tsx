import Link from "next/link";

const TILES = [
  { key: "all", label: "All", href: "/shop", img: null },
  { key: "men", label: "Men", href: "/shop?department=men", img: "/lanes/men.jpg" },
  { key: "women", label: "Women", href: "/shop?department=women", img: "/lanes/women.jpg" },
  { key: "kids", label: "Kids", href: "/shop?department=kids", img: "/lanes/kids.jpg" },
  { key: "teens", label: "Teens", href: "/shop?department=teens", img: "/lanes/teens.jpg" },
  { key: "shoes", label: "Shoes", href: "/shop?category=Shoes", img: "/lanes/shoes.jpg" },
  { key: "underwear", label: "Underwear", href: "/shop?category=Underwear", img: "/lanes/underwear.jpg" },
  { key: "unisex", label: "Unisex", href: "/shop?department=unisex", img: null },
];

export default function ChannelTiles({ active }: { active?: string }) {
  return (
    <ul className="row-scroll flex snap-x gap-3 overflow-x-auto px-2 py-3">
      {TILES.map((t) => {
        const on = active === t.key;
        return (
          <li key={t.key} className="shrink-0 snap-start">
            <Link
              href={t.href}
              className={`tv-tile relative block w-24 overflow-hidden rounded-xl border md:w-28 ${
                on ? "tv-focus border-lime" : "border-night-3"
              }`}
            >
              <div
                className="aspect-square bg-cover bg-center"
                style={
                  t.img
                    ? { backgroundImage: `url(${t.img})` }
                    : { background: "linear-gradient(135deg,#2e2e2e,#1e1e1e)" }
                }
              />
              <div
                className="absolute inset-0"
                style={{
                  background:
                    "linear-gradient(to top, rgba(18,18,18,0.9), rgba(18,18,18,0.1) 60%, transparent)",
                }}
              />
              <span className="absolute bottom-1.5 left-2 text-xs font-bold uppercase tracking-wide text-[#f2efe6]">
                {t.label}
              </span>
            </Link>
          </li>
        );
      })}
    </ul>
  );
}