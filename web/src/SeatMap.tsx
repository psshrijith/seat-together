import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useState } from "react";
import { Link } from "react-router-dom";
import { bookSeats, getSeats, payForSeats } from "./api";
import type { Seat } from "./types";

type SeatMapProps = {
  eventId: number;
};

export function SeatMap({ eventId }: SeatMapProps) {
  const [selectedIds, setSelectedIds] = useState<number[]>([]);
  const {
    data: seats,
    isPending,
    isError,
  } = useQuery({
    queryKey: ["seats", eventId],
    queryFn: () => getSeats(eventId),
  });

  const queryClient = useQueryClient();
  const booking = useMutation({
    mutationFn: () => bookSeats(eventId, selectedIds),
    onSettled: () => {
      setSelectedIds([]);
      return queryClient.invalidateQueries({ queryKey: ["seats", eventId] });
    },
  });
  const payment = useMutation({
    mutationFn: () => payForSeats(eventId),
    onSettled: () => queryClient.invalidateQueries({ queryKey: ["seats", eventId] }),
  });

  if (isPending) return <p className="rounded-2xl bg-card p-8">Loading seats...</p>;
  if (isError) return <p className="rounded-2xl bg-card p-8 text-danger">Could not load the seats.</p>;

  function toggleSeat(id: number) {
    if (selectedIds.includes(id)) {
      setSelectedIds(selectedIds.filter((selectedId) => selectedId !== id));
    } else {
      setSelectedIds([...selectedIds, id]);
    }
  }

  const selectedSeats = seats.filter((seat) => selectedIds.includes(seat.id));

  const total = selectedSeats.reduce((sum, seat) =>  sum + seat.price ,0);

  const mySeats = seats.filter((seat) => seat.is_mine);
  const amountToPay = mySeats.reduce((sum, seat) => sum + seat.price, 0);

  // "A1" is in row "A"
  const rows = [...new Set(seats.map((seat) => seat.seat_number[0]))];

  return (
    <div className="grid items-start gap-4 lg:grid-cols-[2fr_1fr]">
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
                    onClick={() => toggleSeat(seat.id)}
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

      <div className="space-y-4 lg:sticky lg:top-4">
      {mySeats.length > 0 && (
        <div className="flex animate-rise flex-wrap items-center justify-between gap-4 rounded-2xl border-2 border-brand bg-card p-5">
          <div>
            <p className="font-bold">Held for you: {mySeats.map((seat) => seat.seat_number).join(", ")}</p>
            <p className="text-muted">Pay within 10 minutes to keep them.</p>
          </div>
          <button onClick={() => payment.mutate()} disabled={payment.isPending} className={mainButton}>
            {payment.isPending ? "Paying..." : `Pay ₹${amountToPay}`}
          </button>
        </div>
      )}
      {payment.isError && <p role="alert" className="rounded-2xl bg-card p-5 text-danger">{payment.error.message}</p>}
      {payment.isSuccess && <p role="status" className="rounded-2xl bg-card p-5 font-bold text-brand">Paid! <Link to="/tickets" className="underline underline-offset-4">See my tickets</Link></p>}

      <div className="flex flex-wrap items-center justify-between gap-4 rounded-2xl bg-card p-5">
        <div>
          <p className="text-muted">
            {selectedSeats.length === 0
              ? "Pick your seats above"
              : selectedSeats.map((seat) => seat.seat_number).join(", ")}
          </p>
          <p className="text-2xl font-extrabold">₹{total}</p>
        </div>
        <button
          onClick={() => booking.mutate()}
          disabled={selectedSeats.length === 0 || booking.isPending}
          className={mainButton}
        >
          {booking.isPending ? "Booking..." : "Book"}
        </button>
      </div>
      {booking.isError && <p role="alert" className="rounded-2xl bg-card p-5 text-danger">{booking.error.message}</p>}
      </div>
    </div>
  );
}

const mainButton = "rounded-lg bg-brand px-8 py-3 font-bold text-white disabled:opacity-40";

const seatLooks = {
  available: "border-brand bg-card",
  selected: "border-ink bg-pick",
  mine: "border-brand bg-brand text-white",
  taken: "border-line bg-line text-muted",
};

type SeatButtonProps = {
  seat: Seat;
  isSelected: boolean;
  onClick: () => void;
};

function SeatButton({ seat, isSelected, onClick }: SeatButtonProps) {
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
      className={`h-18 w-20 rounded-t-2xl rounded-b-md border-2 transition duration-200 enabled:hover:-translate-y-1 enabled:active:scale-90 ${look}`}
    >
      <span className="block text-lg leading-tight font-bold">{seat.seat_number}</span>
      <span className="block text-sm">{label}</span>
    </button>
  );
}

function LegendItem({ look, label }: { look: string; label: string }) {
  return (
    <li className="flex items-center gap-2">
      <span className={`size-5 rounded-t-md rounded-b-xs border-2 ${look}`} />
      {label}
    </li>
  );
}
