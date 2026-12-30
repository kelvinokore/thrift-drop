import { NextResponse } from "next/server";
import { adminDb, settlePayment } from "@/lib/payments";

export async function GET(request: Request) {
  const { origin, searchParams } = new URL(request.url);
  const reference = searchParams.get("reference") ?? "";
  const { data: order } = await adminDb().from("orders")
    .select("id").eq("payment_reference", reference).maybeSingle();
  if (!order) return NextResponse.redirect(`${origin}/shop`);

  const result = await settlePayment(reference, origin).catch((e) => {
    console.error("Verify failed", e);
    return "error";
  });
  const pay = result === "already_paid" ? "paid" : result;
  return NextResponse.redirect(`${origin}/order/${order.id}?pay=${encodeURIComponent(pay)}`);
}
