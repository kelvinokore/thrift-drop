"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { getCart } from "@/lib/cart";
import { LogoMark } from "@/components/Logo";

const LINKS = [
  { label: "Men", href: "/shop?department=men", color: "bg-[#2B4BFF] text-white" },
  { label: "Women", href: "/shop?department=women", color: "bg-[#FF4FA3] text-black" },
  { label: "Kids", href: "/shop?department=kids", color: "bg-[#FFD400] text-black" },
  { label: "Teens", href: "/shop?department=teens", color: "bg-[#8A4DFF] text-white" },
  { label: "Shoes", href: "/shop?category=Shoes", color: "bg-[#C6F432] text-black" },
  { label: "Underwear", href: "/shop?category=Underwear", color: "bg-white text-black" },
];

const STRIP =
  "NEW DROP  ·  ONE PIECE, ONE OWNER  ·  OKRIKA, BUT MAKE IT CLEAN  ·  E GO GO FAST  ·  ";

export default function SiteHeader() {
  const pathname = usePathname();
  const [count, setCount] = useState(0);
  const [open, setOpen] = useState(false);

  useEffect(() => {
    const update = () => setCount(getCart().length);
    update();
    window.addEventListener("cart-changed", update);
    window.addEventListener("storage", update);
    return () => {
      window.removeEventListener("cart-changed", update);
      window.removeEventListener("storage", update);
    };
  }, []);

  if (pathname.startsWith("/admin")) return null;

  return (
    <header className="sticky top-0 z-40 border-b-4 border-ink bg-bone">
      <div className="overflow-hidden bg-ink py-1 text-xs font-bold tracking-widest text-lime">
        <div className="marquee-track">
          <span className="whitespace-pre">{STRIP.repeat(6)}</span>
          <span className="whitespace-pre" aria-hidden="true">
            {STRIP.repeat(6)}
          </span>
        </div>
      </div>

      <div className="mx-auto flex max-w-5xl items-center justify-between gap-3 px-4 py-3">
        <Link
          href="/"
          onClick={() => setOpen(false)}
          className="flex items-center gap-2"
        >
          <LogoMark size={36} />
          <span className="font-display text-2xl uppercase tracking-wide">
            Thrift Drop
          </span>
        </Link>

        <nav className="hidden flex-wrap items-center gap-2 md:flex">
          {LINKS.map((l) => (
            <Link
              key={l.label}
              href={l.href}
              className={`rounded-full border-2 border-ink px-3 py-1 text-sm font-bold ${l.color}`}
            >
              {l.label}
            </Link>
          ))}
        </nav>

        <div className="flex items-center gap-2">
          <Link
            href="/cart"
            onClick={() => setOpen(false)}
            className="flex items-center gap-2 border-2 border-ink bg-lime px-3 py-1 text-sm font-bold shadow-hard-sm"
          >
            Cart
            <span className="rounded-full bg-ink px-2 text-xs text-lime">
              {count}
            </span>
          </Link>

          <button
            type="button"
            onClick={() => setOpen((o) => !o)}
            aria-label="Open menu"
            aria-expanded={open}
            className="border-2 border-ink bg-white px-2 py-1 text-xl leading-none md:hidden"
          >
            {open ? "✕" : "☰"}
          </button>
        </div>
      </div>

      {open && (
        <nav className="border-t-2 border-ink bg-bone px-4 py-3 md:hidden">
          <div className="flex flex-wrap gap-2">
            <Link
              href="/shop"
              onClick={() => setOpen(false)}
              className="rounded-full border-2 border-ink bg-ink px-3 py-1 text-sm font-bold text-lime"
            >
              Shop all
            </Link>
            {LINKS.map((l) => (
              <Link
                key={l.label}
                href={l.href}
                onClick={() => setOpen(false)}
                className={`rounded-full border-2 border-ink px-3 py-1 text-sm font-bold ${l.color}`}
              >
                {l.label}
              </Link>
            ))}
          </div>
        </nav>
      )}
    </header>
  );
}