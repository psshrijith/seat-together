import { Link } from "react-router-dom";
import type { PaymentMessageProps } from "../../types";

export function PaymentMessage({ error, isPaid }: PaymentMessageProps) {
  if (error)
    return (
      <p role="alert" className="rounded-2xl bg-card p-5 text-danger">
        {error.message}
      </p>
    );
  if (!isPaid) return null;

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
