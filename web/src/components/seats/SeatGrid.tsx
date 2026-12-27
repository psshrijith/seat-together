import { seatLooks } from "../../constants";
import { LegendItem } from "./LegendItem";
import { SeatButton } from "./SeatButton";
import type { SeatGridProps } from "../../types";

export function SeatGrid({ seats, selectedIds, onToggle }: SeatGridProps) {
  // "A1" is in row "A"
  const rows = [...new Set(seats.map((seat) => seat.seat_number[0]))];

  return (
    <div className="animate-rise">
      {/* The edge of the stage, with its light falling on the seats */}
      <div className="relative mx-auto mb-4 h-28 max-w-2xl">
        <div className="absolute inset-0 bg-linear-to-b from-pick/35 to-transparent [clip-path:polygon(8%_10%,92%_10%,100%_100%,0_100%)]" />
        <div className="absolute inset-x-[4%] top-0 h-10 rounded-b-[50%] border-b-4 border-pick bg-ink" />
        <p className="absolute inset-x-0 top-1 text-center font-bold">Stage</p>
      </div>

      <div className="space-y-3 sm:space-y-4">
        {rows.map((row) => (
          <div key={row} className="flex items-center justify-center gap-2 sm:gap-4">
            <span className="w-4 font-bold text-white/70">{row}</span>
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

      <ul className="mt-10 flex flex-wrap justify-center gap-x-6 gap-y-2 text-white/80">
        <LegendItem look={seatLooks.available} label="Available" />
        <LegendItem look={seatLooks.selected} label="Selected" />
        <LegendItem look={seatLooks.mine} label="Held for you" />
        <LegendItem look={seatLooks.taken} label="Taken" />
      </ul>
    </div>
  );
}
