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
    const button = (e.nativeEvent as SubmitEvent).submitter as HTMLButtonElement | null;
    const byBank = button?.value === "bank";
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

    if (!byBank) {
      clearCart();
      window.location.assign(`/api/paystack/start?order=${data}`);
      return;
    }

    // Hold the items for 24 hours while the buyer transfers
    const choice = new FormData();
    choice.set("order", String(data));
    await fetch("/api/paystack/bank", { method: "POST", body: choice }).catch(() => {});

    // Tell the shop owner a new order arrived (never blocks the customer)
    fetch("/api/notify-order", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ orderId: data }),
      keepalive: true,
    }).catch(() => {});

    clearCart();
    router.push(`/order/${data}`);
  }

  const input =
    "w-full rounded-lg border border-night-3 bg-night-2 p-3 text-bone placeholder:text-mist";

  return (
    <main className="mx-auto max-w-2xl p-4 md:p-6">
      <div className="flex items-center justify-between">
        <h1 className="font-display text-4xl uppercase">Checkout</h1>
        <Link href="/cart" className="text-sm text-mist underline hover:text-lime">
          Back to cart
        </Link>
      </div>

      {loading && <p className="mt-6 text-mist">Checking your items...</p>}

      {!loading && items.length === 0 && (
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

      {!loading && items.length > 0 && (
        <>
          <ul className="mt-6 space-y-2">
            {available.map((i) => (
              <li
                key={i.id}
                className="flex justify-between rounded-xl border border-night-3 bg-night-2 p-3"
              >
                <span className="font-semibold">
                  {i.name}{" "}
                  <span className="font-normal text-mist">· Size {i.size}</span>
                </span>
                <span className="font-bold text-lime">
                  ₦{Number(i.price).toLocaleString()}
                </span>
              </li>
            ))}
            {unavailable.map((i) => (
              <li
                key={i.id}
                className="flex justify-between rounded-xl border border-night-3 bg-night p-3"
              >
                <span className="text-mist">{i.name}</span>
                <span className="rounded bg-[#FF4FA3] px-2 text-sm font-bold text-ink">
                  No longer available
                </span>
              </li>
            ))}
          </ul>

          {unavailable.length > 0 && (
            <p className="mt-2 text-sm text-mist">
              Unavailable items are left out of this order.
            </p>
          )}

          <div className="mt-4 flex items-center justify-between border-t border-night-3 pt-4">
            <span className="text-lg font-semibold">Total</span>
            <span className="text-2xl font-bold text-lime">
              ₦{total.toLocaleString()}
            </span>
          </div>

          {error && (
            <p className="mt-4 rounded-lg border border-[#FF4FA3] bg-night-2 p-3 font-semibold text-[#FF4FA3]">
              {error}
            </p>
          )}

          {available.length > 0 ? (
            <form onSubmit={handleSubmit} className="mt-6 space-y-4">
              <input name="name" placeholder="Full name" required className={input} />
              <input name="phone" type="tel" placeholder="Phone number" required className={input} />
              <input name="email" type="email" placeholder="Email" required className={input} />
              <textarea name="address" placeholder="Delivery address" rows={3} required className={input} />

              <p className="text-sm text-mist">
                Pay online with Paystack (items held 30 minutes) or by bank transfer (held 24 hours).
              </p>

              <button
                type="submit"
                disabled={submitting}
                className="w-full rounded-full bg-lime p-3 font-bold text-ink disabled:opacity-50"
              >
                {submitting ? "Placing order..." : "Pay now with Paystack"}
              </button>
              <button
                type="submit"
                value="bank"
                disabled={submitting}
                className="w-full rounded-full border border-night-3 p-3 font-bold disabled:opacity-50"
              >
                Pay by bank transfer instead
              </button>
            </form>
          ) : (
            <p className="mt-6 text-mist">
              Nothing in your cart is available right now.
            </p>
          )}
        </>
      )}
    </main>
  );
}