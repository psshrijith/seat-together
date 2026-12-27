import { seatLooks } from '../../constants'
import type { SeatButtonProps } from '../../types'

export function SeatButton({ seat, isSelected, onClick }: SeatButtonProps) {
  let look = seatLooks.taken
  let label = 'Taken'
  if (seat.is_mine) {
    look = seatLooks.mine
    label = 'Yours'
  } else if (seat.status === 'available') {
    look = isSelected ? seatLooks.selected : seatLooks.available
    label = `₹${seat.price}`
  }

  return (
    <button
      onClick={onClick}
      disabled={seat.status !== 'available'}
      aria-pressed={isSelected}
      className={`h-18 w-20 rounded-t-2xl rounded-b-md border-2 transition duration-200 enabled:hover:-translate-y-1 enabled:active:scale-90 ${look}`}
    >
      <span className="block text-lg leading-tight font-bold">{seat.seat_number}</span>
      <span className="block text-sm">{label}</span>
    </button>
  )
}
