import { mainButton } from '../../constants'
import type { SelectedSeatsProps } from '../../types'

export function SelectedSeats({ seats, isBooking, error, onBook }: SelectedSeatsProps) {
  const total = seats.reduce((sum, seat) => sum + seat.price, 0)

  return (
    <>
      <div className="flex flex-wrap items-center justify-between gap-4 rounded-2xl bg-card p-5">
        <div>
          <p className="text-muted">
            {seats.length === 0 ? 'Pick your seats above' : seats.map((seat) => seat.seat_number).join(', ')}
          </p>
          <p className="text-2xl font-extrabold">₹{total}</p>
        </div>
        <button onClick={onBook} disabled={seats.length === 0 || isBooking} className={mainButton}>
          {isBooking ? 'Booking...' : 'Book'}
        </button>
      </div>
      {error && <p role="alert" className="rounded-2xl bg-card p-5 text-danger">{error.message}</p>}
    </>
  )
}
