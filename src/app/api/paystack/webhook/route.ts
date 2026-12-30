import { isValidWebhook } from "@/lib/paystack";
import { settlePayment } from "@/lib/payments";

export async function POST(request: Request) {
  const raw = await request.text();
  if (!isValidWebhook(raw, request.headers)) return new Response("bad signature", { status: 401 });

  const event = JSON.parse(raw);
  if (event.event === "charge.success") {
    // Safe to repeat. If this throws, we return 500 and Paystack retries.
    await settlePayment(String(event.data.reference), new URL(request.url).origin);
  }
  return new Response("ok");
}
