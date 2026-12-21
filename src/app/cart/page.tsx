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
    <main className="mx-auto max-w-2xl p-6">
      <div className="flex items-center justify-between">
        <h1 className="text-3xl font-bold">Your cart</h1>
        <Link href="/shop" className="text-sm underline">
          Keep shopping
        </Link>
      </div>

      {loading && <p className="mt-6 text-gray-500">Checking your items...</p>}
      {error && <p className="mt-6 text-red-500">Could not check items: {error}</p>}

      {!loading && ids.length === 0 && (
        <p className="mt-6 text-gray-400">
          Your cart is empty.{" "}
          <Link href="/shop" className="underline">
            Go to the shop
          </Link>
        </p>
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
                  className="flex items-center gap-3 rounded-xl border p-3"
                >
                  <div className="h-20 w-20 shrink-0 overflow-hidden rounded bg-gray-800">
                    {photo && (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img
                        src={photo}
                        alt=""
                        className={`h-full w-full object-cover ${
                          gone ? "opacity-40" : ""
                        }`}
                      />
                    )}
                  </div>
                  <div className="flex-1">
                    <p className="font-semibold">
                      {item ? item.name : "This item"}
                    </p>
                    {gone ? (
                      <p className="text-sm font-bold text-red-500">
                        No longer available
                      </p>
                    ) : (
                      <p className="text-sm text-gray-400">
                        Size {item!.size} · ₦
                        {Number(item!.price).toLocaleString()}
                      </p>
                    )}
                  </div>
                  <button
                    onClick={() => removeFromCart(id)}
                    className="text-sm text-red-500 underline"
                  >
                    Remove
                  </button>
                </li>
              );
            })}
          </ul>

          <div className="mt-6 flex items-center justify-between border-t border-gray-700 pt-4">
            <span className="text-lg">Total</span>
            <span className="text-2xl font-bold">
              ₦{total.toLocaleString()}
            </span>
          </div>

          {available.length > 0 ? (
            <Link
              href="/checkout"
              className="mt-4 block w-full rounded bg-white p-3 text-center font-semibold text-black"
            >
              Go to checkout
            </Link>
          ) : (
            <p className="mt-4 text-sm text-gray-400">
              Nothing in your cart is available right now.
            </p>
          )}
        </>
      )}
    </main>
  );
}