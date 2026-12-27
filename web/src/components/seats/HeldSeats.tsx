import { mainButton } from '../../constants'
import type { HeldSeatsProps } from '../../types'

export function HeldSeats({ seats, isPaying, onPay }: HeldSeatsProps) {
  const amountToPay = seats.reduce((sum, seat) => sum + seat.price, 0)

  return (
    <div className="flex animate-rise flex-wrap items-center justify-between gap-4 rounded-2xl border-2 border-brand bg-card p-5">
      <div>
        <p className="font-bold">Held for you: {seats.map((seat) => seat.seat_number).join(', ')}</p>
        <p className="text-muted">Pay within 10 minutes to keep them.</p>
      </div>
      <button onClick={onPay} disabled={isPaying} className={mainButton}>
        {isPaying ? 'Paying...' : `Pay ₹${amountToPay}`}
      </button>
    </div>
  )
}
