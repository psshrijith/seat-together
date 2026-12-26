import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useState } from "react";
import { bookSeats, getSeats } from "./api";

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

  if (isPending) return <p>Loading seats...</p>;
  if (isError) return <p className="text-red-700">Could not load the seats.</p>;

  function toggleSeat(id: number) {
    if (selectedIds.includes(id)) {
      setSelectedIds(selectedIds.filter((selectedId) => selectedId !== id));
    } else {
      setSelectedIds([...selectedIds, id]);
    }
  }

  const selectedSeats = seats.filter((seat) => selectedIds.includes(seat.id));

  const total = selectedSeats.reduce((sum, seat) =>  sum + seat.price ,0);

  return (
    <div>
      <div className="grid grid-cols-3 gap-3">
        {seats.map((seat) => {
          const isSelected = selectedIds.includes(seat.id)

          return (
            <button
              key={seat.id}
              onClick={() => toggleSeat(seat.id)}
              disabled={seat.status !== "available"}
              aria-pressed={isSelected}
              className={`rounded border p-4 disabled:opacity-40 ${isSelected ? "bg-emerald-700 text-white" : ""}`}
            >
              {seat.seat_number} {seat.status === "available" ? `₹${seat.price}` : seat.status}
            </button>
          );
        })}
      </div>
      <p className="mt-6">
        Selected:{" "}
        {selectedSeats.map((seat) => seat.seat_number).join(", ") || "none"}
      </p>
      <p className="font-bold">Total: ₹{total}</p>
      <button
        onClick={() => booking.mutate()}
        disabled={selectedSeats.length === 0 || booking.isPending}
        className="mt-4 rounded bg-emerald-700 px-6 py-3 text-white disabled:opacity-40"
      >
        {booking.isPending ? "Booking..." : "Book"}
      </button>
      {booking.isError && <p role="alert" className="mt-3 text-red-700">{booking.error.message}</p>}
      {booking.isSuccess && <p role="status" className="mt-3 text-emerald-700">These seats are held for you.</p>}
    </div>
  );
}
