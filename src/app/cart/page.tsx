"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { createClient } from "@/lib/supabase/client";
import { getCart, removeFromCart } from "@/lib/cart";

type CartItem = {
  id: string;
  name: string;
  price: number | string;
  size: string;
  is_sold: boolean;
  images: string[] | null;
};

export default function CartPage() {
  const [ids, setIds] = useState<string[]>([]);
  const [items, setItems] = useState<CartItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    async function load() {
      const cartIds = getCart();
      setIds(cartIds);

      if (cartIds.length === 0) {
        setItems([]);
        setLoading(false);
        return;
      }

      // The quiet re-check: ask the database about every item in the cart
      const supabase = createClient();
      const { data, error } = await supabase
        .from("items")
        .select("id, name, price, size, is_sold, images")
        .in("id", cartIds);

      if (error) setError(error.message);
      setItems(data ?? []);
      setLoading(false);
    }

    load();
    window.addEventListener("cart-changed", load);
    return () => window.removeEventListener("cart-changed", load);
  }, []);

  const rows = ids.map((id) => ({
    id,
    item: items.find((i) => i.id === id) ?? null,
  }));

  const available = rows.filter((r) => r.item && !r.item.is_sold);
  const total = available.reduce((sum, r) => sum + Number(r.item!.price), 0);

  return (
    <main className="mx-auto max-w-2xl p-4 md:p-6">
      <div className="flex items-center justify-between">
        <h1 className="font-display text-4xl uppercase">Your cart</h1>
        <Link href="/shop" className="text-sm text-mist underline hover:text-lime">
          Keep shopping
        </Link>
      </div>

      {loading && <p className="mt-6 text-mist">Checking your items...</p>}
      {error && <p className="mt-6 text-red-400">Could not check items: {error}</p>}

      {!loading && ids.length === 0 && (
        <div className="mt-6 rounded-2xl border border-night-3 bg-night-2 p-6 text-center">
          <p className="font-display text-2xl uppercase">Nothing dey here yet</p>
          <Link
            href="/shop"
            className="mt-4 inline-block rounded-full bg-lime px-5 py-2 font-bold text-ink"
          >
            Go to the shop
          </Link>
        </div>
      )}

      {!loading && ids.length > 0 && (
        <>
          <ul className="mt-6 space-y-3">
            {rows.map(({ id, item }) => {
              const gone = !item || item.is_sold;
              const photo = item?.images?.[0];
              return (
                <li
                  key={id}
                  className="flex items-center gap-3 rounded-xl border border-night-3 bg-night-2 p-3"
                >
                  <div className="h-20 w-20 shrink-0 overflow-hidden rounded-lg bg-night-3">
                    {photo && (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img
                        src={photo}
                        alt=""
                        className={`h-full w-full object-cover ${
                          gone ? "opacity-40 grayscale" : ""
                        }`}
                      />
                    )}
                  </div>
                  <div className="flex-1">
                    <p className="font-semibold leading-tight">
                      {item ? item.name : "This item"}
                    </p>
                    {gone ? (
                      <p className="mt-1 inline-block rounded bg-[#FF4FA3] px-2 text-sm font-bold text-ink">
                        No longer available
                      </p>
                    ) : (
                      <p className="text-sm text-mist">
                        Size {item!.size} ·{" "}
                        <span className="font-bold text-lime">
                          ₦{Number(item!.price).toLocaleString()}
                        </span>
                      </p>
                    )}
                  </div>
                  <button
                    onClick={() => removeFromCart(id)}
                    className="rounded-full border border-night-3 px-3 py-1 text-sm text-red-400 hover:border-red-400"
                  >
                    Remove
                  </button>
                </li>
              );
            })}
          </ul>

          <div className="mt-6 flex items-center justify-between border-t border-night-3 pt-4">
            <span className="text-lg font-semibold">Total</span>
            <span className="text-2xl font-bold text-lime">
              ₦{total.toLocaleString()}
            </span>
          </div>

          {available.length > 0 ? (
            <Link
              href="/checkout"
              className="mt-4 block w-full rounded-full bg-lime p-3 text-center font-bold text-ink"
            >
              Go to checkout
            </Link>
          ) : (
            <p className="mt-4 text-sm text-mist">
              Nothing in your cart is available right now.
            </p>
          )}
        </>
      )}
    </main>
  );
}