"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { addToCart, getCart } from "@/lib/cart";

export default function AddToCartButton({
  itemId,
  isSold,
}: {
  itemId: string;
  isSold: boolean;
}) {
  const [inCart, setInCart] = useState(false);

  useEffect(() => {
    const update = () => setInCart(getCart().includes(itemId));
    update();
    window.addEventListener("cart-changed", update);
    return () => window.removeEventListener("cart-changed", update);
  }, [itemId]);

  if (isSold) {
    return (
      <button
        disabled
        className="mt-6 w-full cursor-not-allowed rounded bg-gray-700 p-3 font-semibold text-gray-400"
      >
        Sold out
      </button>
    );
  }

  if (inCart) {
    return (
      <Link
        href="/cart"
        className="mt-6 block w-full rounded border border-white p-3 text-center font-semibold"
      >
        In cart ✓ View cart
      </Link>
    );
  }

  return (
    <button
      onClick={() => addToCart(itemId)}
      className="mt-6 w-full rounded bg-white p-3 font-semibold text-black"
    >
      Add to cart
    </button>
  );
}