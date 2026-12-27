import { Link } from 'react-router-dom'
import type { PaymentMessageProps } from '../../types'

export function PaymentMessage({ error, isPaid }: PaymentMessageProps) {
  if (error) return <p role="alert" className="rounded-2xl bg-card p-5 text-danger">{error.message}</p>
  if (!isPaid) return null

  return (
    <p role="status" className="rounded-2xl bg-card p-5 font-bold text-brand">
      Paid! <Link to="/tickets" className="underline underline-offset-4">See my tickets</Link>
    </p>
  )
}
