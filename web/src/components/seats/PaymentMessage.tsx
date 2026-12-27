import { Link } from "react-router-dom";
import type { PaymentMessageProps } from "../../types";

export function PaymentMessage({ error, result }: PaymentMessageProps) {
  if (error) {
    return (
      <p role="alert" className="rounded-2xl bg-card p-5 text-danger">
        {error.message}
      </p>
    );
  }
  if (!result) return null;

  if (result.status === "cancelled") {
    return (
      <p role="status" className="rounded-2xl bg-card p-5 text-ink">
        You haven't paid yet. Your seats stay held until the time ends.
      </p>
    );
  }

  if (result.status === "refunded") {
    return (
      <div role="alert" className="rounded-2xl bg-card p-6 text-ink">
        <p className="text-2xl leading-none font-extrabold tracking-tight">
          Your seats are gone, sorry
        </p>
        <p className="mt-3">
          They were no longer held for you when your payment arrived. We're returning the full ₹
          {result.amount}.
        </p>
      </div>
    );
  }

  return (
    <div role="status" className="ticket animate-rise rounded-2xl bg-pick p-6 text-ink">
      <p className="text-3xl leading-none font-extrabold tracking-tight">Paid! See you there.</p>
      <Link
        to="/tickets"
        className="mt-5 inline-block rounded-xl bg-ink px-6 py-3 font-bold text-white transition hover:bg-brand"
      >
        See my tickets
      </Link>
    </div>
  );
}
