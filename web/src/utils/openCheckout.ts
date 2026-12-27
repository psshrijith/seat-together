import type { Checkout, PaymentProof } from "../types";

type RazorpayAnswer = {
  razorpay_order_id: string;
  razorpay_payment_id: string;
  razorpay_signature: string;
};

declare global {
  interface Window {
    Razorpay?: new (options: object) => { open: () => void };
  }
}

// Load Razorpay's script only when someone pays, so the other pages stay fast
function loadRazorpay() {
  return new Promise<void>((resolve, reject) => {
    if (window.Razorpay) return resolve();
    const script = document.createElement("script");
    script.src = "https://checkout.razorpay.com/v1/checkout.js";
    script.addEventListener("load", () => resolve());
    script.addEventListener("error", () => {
      script.remove();
      reject(new Error("Could not open the payment window. Check your internet, then try again."));
    });
    document.head.append(script);
  });
}

// Shows the payment window. Gives the proof of payment, or null if the user closes the window
export async function openCheckout({ keyId, orderId }: Checkout): Promise<PaymentProof | null> {
  await loadRazorpay();
  return new Promise((resolve) => {
    const checkout = new window.Razorpay!({
      key: keyId,
      order_id: orderId,
      name: "SeatTogether",
      theme: { color: "#4530c9" },
      handler: (answer: RazorpayAnswer) =>
        resolve({
          orderId: answer.razorpay_order_id,
          paymentId: answer.razorpay_payment_id,
          signature: answer.razorpay_signature,
        }),
      modal: { ondismiss: () => resolve(null) },
    });
    checkout.open();
  });
}
