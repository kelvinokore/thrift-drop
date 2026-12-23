"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase/client";
import { clearCart, getCart } from "@/lib/cart";

type CartItem = {
  id: string;
  name: string;
  price: number | string;
  size: string;
  is_sold: boolean;
};

export default function CheckoutPage() {
  const router = useRouter();
  const [items, setItems] = useState<CartItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");

  async function loadItems() {
    const ids = getCart();
    if (ids.length === 0) {
      setItems([]);
      setLoading(false);
      return;
    }
    // Quiet re-check: ask the database what is still available
    const supabase = createClient();
    const { data } = await supabase
      .from("items")
      .select("id, name, price, size, is_sold")
      .in("id", ids);
    setItems(data ?? []);
    setLoading(false);
  }

  useEffect(() => {
    loadItems();
  }, []);

  const available = items.filter((i) => !i.is_sold);
  const unavailable = items.filter((i) => i.is_sold);
  const total = available.reduce((sum, i) => sum + Number(i.price), 0);

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (submitting || available.length === 0) return;

    setError("");
    setSubmitting(true);

    const form = new FormData(e.currentTarget);
    const supabase = createClient();

    const { data, error } = await supabase.rpc("place_order", {
      p_customer_name: String(form.get("name") ?? ""),
      p_phone: String(form.get("phone") ?? ""),
      p_email: String(form.get("email") ?? ""),
      p_address: String(form.get("address") ?? ""),
      p_item_ids: available.map((i) => i.id),
    });

    if (error) {
      if (error.message.includes("ITEM_UNAVAILABLE")) {
        const goneId = error.message.split("ITEM_UNAVAILABLE:")[1]?.trim();
        const goneName =
          items.find((i) => i.id === goneId)?.name ?? "One of your items";
        setError(
          `Sorry, ${goneName} was just bought by someone else. Nothing was ordered. Your cart has been updated.`
        );
        await loadItems();
      } else if (error.message.includes("MISSING_DETAILS")) {
        setError("Please fill in your name, phone number and address.");
      } else if (error.message.includes("EMPTY_CART")) {
        setError("Your cart is empty.");
      } else {
        setError(`Could not place the order: ${error.message}`);
      }
      setSubmitting(false);
      return;
    }

    clearCart();
    router.push(`/order/${data}`);
  }

  const input = "w-full border-2 border-ink bg-white p-3";

  return (
    <main className="mx-auto max-w-2xl p-4 md:p-6">
      <div className="flex items-center justify-between">
        <h1 className="font-display text-4xl uppercase">Checkout</h1>
        <Link href="/cart" className="text-sm font-bold underline">
          Back to cart
        </Link>
      </div>

      {loading && <p className="mt-6 text-gray-700">Checking your items...</p>}

      {!loading && items.length === 0 && (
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

      {!loading && items.length > 0 && (
        <>
          <ul className="mt-6 space-y-2">
            {available.map((i) => (
              <li
                key={i.id}
                className="flex justify-between border-2 border-ink bg-white p-3"
              >
                <span className="font-bold">
                  {i.name}{" "}
                  <span className="font-normal text-gray-600">· Size {i.size}</span>
                </span>
                <span className="font-bold">
                  ₦{Number(i.price).toLocaleString()}
                </span>
              </li>
            ))}
            {unavailable.map((i) => (
              <li
                key={i.id}
                className="flex justify-between border-2 border-ink bg-gray-200 p-3"
              >
                <span className="text-gray-600">{i.name}</span>
                <span className="border-2 border-ink bg-[#FF4FA3] px-2 text-sm font-bold">
                  No longer available
                </span>
              </li>
            ))}
          </ul>

          {unavailable.length > 0 && (
            <p className="mt-2 text-sm text-gray-700">
              Unavailable items are left out of this order.
            </p>
          )}

          <div className="mt-4 flex items-center justify-between border-t-4 border-ink pt-4">
            <span className="text-lg font-bold uppercase">Total</span>
            <span className="border-2 border-ink bg-lime px-3 py-1 text-2xl font-bold">
              ₦{total.toLocaleString()}
            </span>
          </div>

          {error && (
            <p className="mt-4 border-2 border-ink bg-[#FF4FA3] p-3 font-bold">
              {error}
            </p>
          )}

          {available.length > 0 ? (
            <form onSubmit={handleSubmit} className="mt-6 space-y-4">
              <input name="name" placeholder="Full name" required className={input} />
              <input name="phone" type="tel" placeholder="Phone number" required className={input} />
              <input name="email" type="email" placeholder="Email (optional)" className={input} />
              <textarea name="address" placeholder="Delivery address" rows={3} required className={input} />

              <p className="text-sm text-gray-700">
                No payment is taken online. We will contact you to arrange payment and delivery.
              </p>

              <button
                type="submit"
                disabled={submitting}
                className="w-full border-2 border-ink bg-ink p-3 font-bold uppercase text-lime shadow-hard-sm disabled:opacity-50"
              >
                {submitting ? "Placing order..." : "Place order"}
              </button>
            </form>
          ) : (
            <p className="mt-6 text-gray-700">
              Nothing in your cart is available right now.
            </p>
          )}
        </>
      )}
    </main>
  );
}