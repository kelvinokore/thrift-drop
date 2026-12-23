"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

export default function SiteFooter() {
  const pathname = usePathname();
  if (pathname.startsWith("/admin")) return null;

  return (
    <footer className="mt-8 border-t-4 border-ink bg-ink text-bone">
      <div className="mx-auto max-w-5xl px-4 py-8">
        <p className="inline-block bg-lime px-2 font-display text-2xl uppercase text-ink">
          Thrift Drop
        </p>
        <p className="mt-3 max-w-sm text-sm text-gray-300">
          One-of-a-kind secondhand pieces. Okrika, but make it clean. Once it&apos;s
          gone, it&apos;s gone.
        </p>

        <div className="mt-5 flex flex-wrap gap-x-6 gap-y-2 text-sm font-bold">
          <Link href="/shop" className="hover:text-lime">
            Shop all
          </Link>
          <Link href="/shop?department=men" className="hover:text-lime">
            Men
          </Link>
          <Link href="/shop?department=women" className="hover:text-lime">
            Women
          </Link>
          <Link href="/shop?department=kids" className="hover:text-lime">
            Kids
          </Link>
          <Link href="/cart" className="hover:text-lime">
            Cart
          </Link>
        </div>

        <div className="mt-6 flex items-center justify-between border-t border-gray-700 pt-4 text-xs text-gray-400">
          <span>© 2026 Thrift Drop</span>
          <Link href="/admin/login" className="hover:text-lime">
            Admin
          </Link>
        </div>
      </div>
    </footer>
  );
}