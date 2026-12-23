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
        <Link href="/shop" className="text-sm font-bold underline">
          Keep shopping
        </Link>
      </div>

      {loading && <p className="mt-6 text-gray-700">Checking your items...</p>}
      {error && <p className="mt-6 text-red-600">Could not check items: {error}</p>}

      {!loading && ids.length === 0 && (
        <div className="mt-6 border-2 border-ink bg-white p-6 text-center shadow-hard-sm">
          <p className="font-display text-2xl uppercase">Nothing dey here yet</p>
          <Link
            href="/shop"
            className="mt-4 inline-block border-2 border-ink bg-lime px-5 py-2 font-bold uppercase"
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
                  className="flex items-center gap-3 border-2 border-ink bg-white p-3 shadow-hard-sm"
                >
                  <div className="h-20 w-20 shrink-0 overflow-hidden border-2 border-ink bg-gray-200">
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
                    <p className="font-display text-lg uppercase leading-tight">
                      {item ? item.name : "This item"}
                    </p>
                    {gone ? (
                      <p className="mt-1 inline-block border-2 border-ink bg-[#FF4FA3] px-2 text-sm font-bold">
                        No longer available
                      </p>
                    ) : (
                      <p className="text-sm text-gray-700">
                        Size {item!.size} ·{" "}
                        <span className="font-bold">
                          ₦{Number(item!.price).toLocaleString()}
                        </span>
                      </p>
                    )}
                  </div>
                  <button
                    onClick={() => removeFromCart(id)}
                    className="border-2 border-ink bg-white px-3 py-1 text-sm font-bold text-red-600"
                  >
                    Remove
                  </button>
                </li>
              );
            })}
          </ul>

          <div className="mt-6 flex items-center justify-between border-t-4 border-ink pt-4">
            <span className="text-lg font-bold uppercase">Total</span>
            <span className="border-2 border-ink bg-lime px-3 py-1 text-2xl font-bold">
              ₦{total.toLocaleString()}
            </span>
          </div>

          {available.length > 0 ? (
            <Link
              href="/checkout"
              className="mt-4 block w-full border-2 border-ink bg-ink p-3 text-center font-bold uppercase text-lime shadow-hard-sm"
            >
              Go to checkout
            </Link>
          ) : (
            <p className="mt-4 text-sm text-gray-700">
              Nothing in your cart is available right now.
            </p>
          )}
        </>
      )}
    </main>
  );
}