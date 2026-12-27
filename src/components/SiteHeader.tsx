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

const LINK_STYLE =
  "text-xs font-bold uppercase tracking-widest text-mist underline-offset-8 hover:text-bone hover:underline hover:decoration-lime hover:decoration-2";

const ICON_BTN =
  "grid h-10 w-10 place-items-center rounded-full border border-night-3 hover:border-lime";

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
    <header className="sticky top-0 z-40 border-b border-night-3 bg-night text-bone">
      <div className="overflow-hidden bg-night-2 py-0.5 text-[10px] font-bold tracking-widest text-lime md:py-1 md:text-[11px]">
        <div className="marquee-track">
          <span className="whitespace-pre">{STRIP.repeat(6)}</span>
          <span className="whitespace-pre" aria-hidden="true">
            {STRIP.repeat(6)}
          </span>
        </div>
      </div>

      <div className="mx-auto flex max-w-5xl items-center gap-2 px-3 py-2 md:px-4 md:py-3">
        {/* Menu icon: phones only */}
        <button
          type="button"
          onClick={() => setOpen((o) => !o)}
          aria-label={open ? "Close menu" : "Open menu"}
          aria-expanded={open}
          className={`${ICON_BTN} md:hidden`}
        >
          <svg
            viewBox="0 0 24 24"
            width="20"
            height="20"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            aria-hidden="true"
          >
            {open ? (
              <path d="M6 6l12 12M18 6L6 18" />
            ) : (
              <path d="M4 7h16M4 12h16M4 17h16" />
            )}
          </svg>
        </button>

        <Link
          href="/"
          onClick={() => setOpen(false)}
          className="flex-1 font-display text-2xl uppercase tracking-wide md:text-3xl"
        >
          Thrift Drop
        </Link>

        <div className="flex items-center gap-2">
          <ThemeToggle />

          <Link
            href="/cart"
            onClick={() => setOpen(false)}
            aria-label={`Cart, ${count} ${count === 1 ? "item" : "items"}`}
            className={`${ICON_BTN} relative`}
          >
            <svg
              viewBox="0 0 24 24"
              width="20"
              height="20"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
              aria-hidden="true"
            >
              <path d="M3 4h2l2.4 11.2a1 1 0 0 0 1 .8h8.8a1 1 0 0 0 1-.8L20 8H6.2" />
              <circle cx="9.5" cy="20" r="1.3" />
              <circle cx="17" cy="20" r="1.3" />
            </svg>
            {count > 0 && (
              <span className="absolute -right-1 -top-1 grid h-5 min-w-5 place-items-center rounded-full bg-lime px-1 text-[11px] font-bold text-ink">
                {count > 9 ? "9+" : count}
              </span>
            )}
          </Link>
        </div>
      </div>

      {/* Desktop: plain text links, no boxes */}
      <nav className="hidden pb-3 md:block">
        <ul className="mx-auto flex max-w-5xl flex-wrap justify-center gap-x-8 gap-y-1 px-4">
          {LINKS.map((l) => (
            <li key={l.label}>
              <Link href={l.href} className={LINK_STYLE}>
                {l.label}
              </Link>
            </li>
          ))}
        </ul>
      </nav>

      {/* Phone: simple list */}
      {open && (
        <nav className="px-4 pb-4 md:hidden">
          <ul className="space-y-1">
            {LINKS.map((l) => (
              <li key={l.label}>
                <Link
                  href={l.href}
                  onClick={() => setOpen(false)}
                  className="block py-2 text-sm font-bold uppercase tracking-widest hover:text-lime"
                >
                  {l.label}
                </Link>
              </li>
            ))}
          </ul>
        </nav>
      )}
    </header>
  );
}