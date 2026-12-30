import { NextResponse } from "next/server";
import { adminDb, UUID } from "@/lib/payments";

export async function POST(request: Request) {
  const id = String((await request.formData()).get("order") ?? "");
  const { origin } = new URL(request.url);
  if (!UUID.test(id)) return NextResponse.redirect(`${origin}/cart`, 303);
  await adminDb().rpc("choose_bank_transfer", { p_order_id: id });
  return NextResponse.redirect(`${origin}/order/${id}`, 303);
}
