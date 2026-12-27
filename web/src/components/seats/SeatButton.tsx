import { seatLooks } from "../../constants";
import type { SeatButtonProps } from "../../types";

export function SeatButton({ seat, isSelected, onClick }: SeatButtonProps) {
  let look = seatLooks.taken;
  let label = "Taken";
  if (seat.is_mine) {
    look = seatLooks.mine;
    label = "Yours";
  } else if (seat.status === "available") {
    look = isSelected ? seatLooks.selected : seatLooks.available;
    label = `₹${seat.price}`;
  }

  return (
    <button
      onClick={onClick}
      disabled={seat.status !== "available"}
      aria-pressed={isSelected}
      className={`h-20 max-w-28 min-w-0 flex-1 rounded-t-2xl rounded-b-md border-2 transition duration-200 enabled:hover:-translate-y-1 enabled:hover:border-pick enabled:active:scale-90 sm:h-24 ${look}`}
    >
      <span className="block text-xl leading-tight font-extrabold">{seat.seat_number}</span>
      <span className="block text-sm">{label}</span>
    </button>
  );
}
