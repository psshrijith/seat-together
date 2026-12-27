// The only file that talks to Razorpay. The rest of the server doesn't know which company we use
import { createHmac, timingSafeEqual } from "node:crypto";

const keyId = process.env.RAZORPAY_KEY_ID;
const keySecret = process.env.RAZORPAY_KEY_SECRET;

if (!keyId || !keySecret) {
  throw new Error("Set RAZORPAY_KEY_ID and RAZORPAY_KEY_SECRET in server/.env first");
}

export const razorpayKeyId = keyId;

// Thrown when Razorpay is down, slow, or says no
export class RazorpayError extends Error {}

type RazorpayPayment = { id: string; status: string; amount: number; amount_refunded: number };

async function callRazorpay<T>(path: string, data?: unknown, headers = {}): Promise<T> {
  let response: Response;
  try {
    response = await fetch(`https://api.razorpay.com/v1${path}`, {
      method: data ? "POST" : "GET",
      headers: {
        Authorization: `Basic ${Buffer.from(`${keyId}:${keySecret}`).toString("base64")}`,
        "Content-Type": "application/json",
        ...headers,
      },
      body: data ? JSON.stringify(data) : undefined,
      signal: AbortSignal.timeout(10_000),
    });
  } catch (error) {
    throw new RazorpayError(`Could not reach Razorpay for ${path}`, { cause: error });
  }
  const body = await response.json().catch(() => null);
  if (!response.ok || !body) {
    throw new RazorpayError(`Razorpay said ${response.status}: ${body?.error?.description}`);
  }
  return body as T;
}

// Razorpay counts in paise, and 100 paise make one rupee
const toPaise = (rupees: number) => rupees * 100;

export async function createOrder(rupees: number) {
  const order = await callRazorpay<{ id: string }>("/orders", {
    amount: toPaise(rupees),
    currency: "INR",
  });
  return order.id;
}

export async function findSuccessfulPayment(orderId: string, rupees: number) {
  const { items } = await callRazorpay<{ items: RazorpayPayment[] }>(`/orders/${orderId}/payments`);

  const captured = items.find(({ status }) => status === "captured");
  if (captured) return captured.id;

  // "authorized" means the bank said yes, but the money isn't ours until we capture it
  const waiting = items.find(({ status }) => status === "authorized");
  if (!waiting) return undefined;
  await callRazorpay(`/payments/${waiting.id}/capture`, {
    amount: toPaise(rupees),
    currency: "INR",
  });
  return waiting.id;
}

// Only Razorpay and we know the secret, so only we two can make this signature
export function isSignatureValid(orderId: string, paymentId: string, signature: string) {
  const expected = createHmac("sha256", keySecret!).update(`${orderId}|${paymentId}`).digest();
  const received = Buffer.from(signature, "hex");
  return received.length === expected.length && timingSafeEqual(received, expected);
}

// Safe to call again: a payment is never refunded twice
export async function refundPayment(paymentId: string, rupees: number) {
  const payment = await callRazorpay<RazorpayPayment>(`/payments/${paymentId}`);
  if (payment.amount_refunded >= toPaise(rupees)) return;
  await callRazorpay(
    `/payments/${paymentId}/refund`,
    { amount: toPaise(rupees) },
    { "X-Refund-Idempotency": `refund-${paymentId}` },
  );
}
