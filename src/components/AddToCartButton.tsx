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
        className="mt-6 w-full cursor-not-allowed border-2 border-ink bg-gray-300 p-3 font-bold uppercase text-gray-600"
      >
        Sold out · e don go
      </button>
    );
  }

  if (inCart) {
    return (
      <Link
        href="/cart"
        className="mt-6 block w-full border-2 border-ink bg-lime p-3 text-center font-bold uppercase shadow-hard-sm"
      >
        In cart ✓ View cart
      </Link>
    );
  }

  return (
    <button
      onClick={() => addToCart(itemId)}
      className="mt-6 w-full border-2 border-ink bg-ink p-3 font-bold uppercase text-lime shadow-hard-sm transition-transform hover:-translate-y-1"
    >
      Add to cart
    </button>
  );
}