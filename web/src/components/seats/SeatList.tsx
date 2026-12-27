import type { SeatListProps } from "../../types";

export function SeatList({ seats }: SeatListProps) {
  const total = seats.reduce((sum, seat) => sum + seat.price, 0);

  return (
    <>
      <ul className="mt-4 space-y-2 text-lg">
        {seats.map((seat) => (
          <li key={seat.id} className="flex justify-between">
            <span className="font-bold">Seat {seat.seat_number}</span>
            <span>₹{seat.price}</span>
          </li>
        ))}
      </ul>
      <p className="mt-6 flex items-end justify-between">
        <span>Total</span>
        <span className="text-4xl leading-none font-extrabold tracking-tight">₹{total}</span>
      </p>
    </>
  );
}
