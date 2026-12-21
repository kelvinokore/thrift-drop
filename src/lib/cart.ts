const KEY = "thrift-drop-cart";

export function getCart(): string[] {
  if (typeof window === "undefined") return [];
  try {
    const raw = localStorage.getItem(KEY);
    const parsed = raw ? JSON.parse(raw) : [];
    return Array.isArray(parsed)
      ? parsed.filter((x) => typeof x === "string")
      : [];
  } catch {
    return [];
  }
}

function save(ids: string[]) {
  try {
    localStorage.setItem(KEY, JSON.stringify(ids));
  } catch {
    // storage blocked or full: ignore
  }
  window.dispatchEvent(new Event("cart-changed"));
}

export function addToCart(id: string) {
  const cart = getCart();
  if (!cart.includes(id)) save([...cart, id]);
}

export function removeFromCart(id: string) {
  save(getCart().filter((x) => x !== id));
}

export function clearCart() {
  save([]);
}