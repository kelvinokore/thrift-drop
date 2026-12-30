// SERVER ONLY. Never import this from a "use client" file.
import { createHmac, timingSafeEqual } from "node:crypto";

const API = "https://api.paystack.co";

function secretKey(): string {
  const key = process.env.PAYSTACK_SECRET_KEY;
  if (!key) throw new Error("PAYSTACK_SECRET_KEY is not set");
  return key;
}

async function call<T>(path: string, init?: RequestInit): Promise<T> {
  const res = await fetch(`${API}${path}`, {
    ...init,
    headers: {
      Authorization: `Bearer ${secretKey()}`,
      "Content-Type": "application/json",
    },
    cache: "no-store",
    signal: AbortSignal.timeout(15_000),
  });
  const body = await res.json().catch(() => null);
  if (!res.ok || !body?.status) {
    throw new Error(`Paystack ${res.status}: ${body?.message ?? "no response body"}`);
  }
  return body.data as T;
}

/** Naira (number or numeric string from the database) to whole kobo. */
export function toKobo(naira: number | string): number {
  const kobo = Math.round(Number(naira) * 100);
  if (!Number.isSafeInteger(kobo) || kobo <= 0) throw new Error("Invalid order total");
  return kobo;
}

export function initializeTransaction(input: {
  email: string;
  amountKobo: number;
  reference: string; // only letters, numbers, - . =
  callbackUrl: string;
}) {
  return call<{ authorization_url: string; access_code: string; reference: string }>(
    "/transaction/initialize",
    {
      method: "POST",
      body: JSON.stringify({
        email: input.email,
        amount: input.amountKobo,
        currency: "NGN",
        reference: input.reference,
        callback_url: input.callbackUrl,
      }),
    },
  );
}

export type VerifiedTransaction = {
  status: string; // "success", "failed", "abandoned", ...
  reference: string;
  amount: number; // kobo
  currency: string;
  paid_at: string | null;
};

export function verifyTransaction(reference: string) {
  return call<VerifiedTransaction>(`/transaction/verify/${encodeURIComponent(reference)}`);
}

/** True only if Paystack's record matches what our database expects. */
export function isPaidInFull(
  tx: VerifiedTransaction,
  expected: { reference: string; amountKobo: number },
): boolean {
  return (
    tx.status === "success" &&
    tx.currency === "NGN" &&
    tx.reference === expected.reference &&
    tx.amount === expected.amountKobo
  );
}

function sameHex(expected: Buffer, hex: string): boolean {
  return /^[0-9a-f]{128}$/.test(hex) && timingSafeEqual(expected, Buffer.from(hex, "hex"));
}

/**
 * rawBody must be the exact text received (await req.text()), not re-serialised JSON.
 * Uses the new Paystack-Signature header when a signing secret is configured,
 * otherwise the older x-paystack-signature header.
 */
export function isValidWebhook(rawBody: string, headers: Headers): boolean {
  const signingSecret = process.env.PAYSTACK_WEBHOOK_SECRET; // whsec_... (optional)
  const signed = headers.get("paystack-signature");

  if (signingSecret && signed) {
    const parts = signed.split(",").map((p) => p.trim());
    const t = parts.find((p) => p.startsWith("t="))?.slice(2) ?? "";
    if (!/^[0-9]+$/.test(t)) return false;
    if (Math.abs(Date.now() / 1000 - Number(t)) > 300) return false;
    const expected = createHmac("sha512", signingSecret).update(`${t}.${rawBody}`).digest();
    return parts
      .filter((p) => p.startsWith("v1="))
      .some((p) => sameHex(expected, p.slice(p.indexOf(":") + 1)));
  }

  const legacy = headers.get("x-paystack-signature") ?? "";
  const expected = createHmac("sha512", secretKey()).update(rawBody).digest();
  return sameHex(expected, legacy);
}
