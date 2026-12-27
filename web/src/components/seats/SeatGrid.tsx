import { seatLooks } from '../../constants'
import { LegendItem } from './LegendItem'
import { SeatButton } from './SeatButton'
import type { SeatGridProps } from '../../types'

export function SeatGrid({ seats, selectedIds, onToggle }: SeatGridProps) {
  // "A1" is in row "A"
  const rows = [...new Set(seats.map((seat) => seat.seat_number[0]))]

  return (
    <div className="animate-rise rounded-2xl bg-card px-4 py-8 sm:px-8">
      <div className="mx-auto mb-10 max-w-md rounded-b-[50%] bg-ink py-3 text-center text-white">Stage</div>

      <div className="space-y-3">
        {rows.map((row) => (
          <div key={row} className="flex items-center justify-center gap-3">
            <span className="w-4 font-bold text-muted">{row}</span>
            {seats
              .filter((seat) => seat.seat_number[0] === row)
              .map((seat) => (
                <SeatButton
                  key={seat.id}
                  seat={seat}
                  isSelected={selectedIds.includes(seat.id)}
                  onClick={() => onToggle(seat.id)}
                />
              ))}
            <span className="w-4" />
          </div>
        ))}
      </div>

      <ul className="mt-10 flex flex-wrap justify-center gap-x-6 gap-y-2 text-muted">
        <LegendItem look={seatLooks.available} label="Available" />
        <LegendItem look={seatLooks.selected} label="Selected" />
        <LegendItem look={seatLooks.mine} label="Held for you" />
        <LegendItem look={seatLooks.taken} label="Taken" />
      </ul>
    </div>
  )
}
