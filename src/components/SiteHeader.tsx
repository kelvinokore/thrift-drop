"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { getCart } from "@/lib/cart";
import ThemeToggle from "@/components/ThemeToggle";

const LINKS = [
  { label: "Shop all", href: "/shop" },
  { label: "Men", href: "/shop?department=men" },
  { label: "Women", href: "/shop?department=women" },
  { label: "Kids", href: "/shop?department=kids" },
  { label: "Teens", href: "/shop?department=teens" },
  { label: "Shoes", href: "/shop?category=Shoes" },
  { label: "Underwear", href: "/shop?category=Underwear" },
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
    <header className="sticky top-0 z-40 bg-night text-bone">
      <div className="overflow-hidden border-b border-night-3 bg-night-2 py-1 text-[11px] font-bold tracking-widest text-lime">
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
          className="font-display text-3xl uppercase tracking-wide"
        >
          Thrift Drop
        </Link>

        <div className="flex items-center gap-2">
          <ThemeToggle />

          <Link
            href="/cart"
            onClick={() => setOpen(false)}
            className="flex items-center gap-2 rounded-full bg-lime px-4 py-1.5 text-sm font-bold text-ink"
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
            className="rounded border border-night-3 px-2.5 py-1 text-xl leading-none md:hidden"
          >
            {open ? "✕" : "☰"}
          </button>
        </div>
      </div>

      {/* Desktop: full-width bar, equal links, thin dividers */}
      <nav className="hidden border-y border-night-3 md:block">
        <ul className="mx-auto flex max-w-5xl">
          {LINKS.map((l) => (
            <li
              key={l.label}
              className="flex-1 border-r border-night-3 first:border-l"
            >
              <Link
                href={l.href}
                className="block px-3 py-2.5 text-center text-xs font-bold uppercase tracking-widest hover:bg-night-2 hover:text-lime"
              >
                {l.label}
              </Link>
            </li>
          ))}
        </ul>
      </nav>

      {/* Phone: list with a line between rows */}
      {open && (
        <nav className="border-y border-night-3 md:hidden">
          <ul className="divide-y divide-night-3">
            {LINKS.map((l) => (
              <li key={l.label}>
                <Link
                  href={l.href}
                  onClick={() => setOpen(false)}
                  className="block px-4 py-3 text-sm font-bold uppercase tracking-widest hover:text-lime"
                >
                  {l.label}
                </Link>
              </li>
            ))}
          </ul>
        </nav>
      )}
      <div className="h-px bg-night-3 md:hidden" />
    </header>
  );
}