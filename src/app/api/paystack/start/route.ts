import { NextResponse } from "next/server";
import { initializeTransaction, toKobo } from "@/lib/paystack";
import { adminDb, settlePayment, UUID } from "@/lib/payments";

export async function GET(request: Request) {
  const { origin, searchParams } = new URL(request.url);
  const id = searchParams.get("order") ?? "";
  if (!UUID.test(id)) return NextResponse.redirect(`${origin}/cart`);
  const back = (pay: string) => NextResponse.redirect(`${origin}/order/${id}?pay=${pay}`);

  try {
    const db = adminDb();
    const begin = async () => {
      const { data, error } = await db.rpc("start_payment", {
        p_order_id: id,
        p_reference: `TD-${id.replace(/-/g, "")}`,
      });
      if (error) throw new Error(error.message);
      return data as { total: number; email: string | null; reference: string; url: string | null };
    };
    const order = await begin();

    if (order.url) {
      // Resume. If it was already paid, record that instead of charging again.
      const state = await settlePayment(order.reference, origin).catch(() => "unknown");
      if (state === "paid" || state === "already_paid") return back("paid");
      return NextResponse.redirect(order.url);
    }
    if (!order.email) return back("noemail");

    try {
      const tx = await initializeTransaction({
        email: order.email,
        amountKobo: toKobo(order.total), // from the database, never the browser
        reference: order.reference,
        callbackUrl: `${origin}/api/paystack/callback`,
      });
      await db.from("orders").update({ payment_url: tx.authorization_url }).eq("id", id);
      return NextResponse.redirect(tx.authorization_url);
    } catch (e) {
      // Double click: the other request may have just created it.
      await new Promise((r) => setTimeout(r, 2000));
      const again = await begin();
      if (again.url) return NextResponse.redirect(again.url);
      throw e;
    }
  } catch (e) {
    console.error("Start payment failed", e);
    return back("error");
  }
}
