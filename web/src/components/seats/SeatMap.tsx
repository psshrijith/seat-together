import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useState } from "react";
import { bookSeats, getSeats, payForSeats } from "../../api";
import { HeldSeats } from "./HeldSeats";
import { PaymentMessage } from "./PaymentMessage";
import { SeatGrid } from "./SeatGrid";
import { SelectedSeats } from "./SelectedSeats";
import type { SeatMapProps } from "../../types";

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
  const mySeats = seats.filter((seat) => seat.is_mine);

  return (
    <div className="grid items-start gap-4 lg:grid-cols-[2fr_1fr]">
      <SeatGrid seats={seats} selectedIds={selectedIds} onToggle={toggleSeat} />

      <div className="space-y-4 lg:sticky lg:top-4">
        {mySeats.length > 0 && (
          <HeldSeats seats={mySeats} isPaying={payment.isPending} onPay={() => payment.mutate()} />
        )}
        <PaymentMessage error={payment.error} isPaid={payment.isSuccess} />
        <SelectedSeats
          seats={selectedSeats}
          isBooking={booking.isPending}
          error={booking.error}
          onBook={() => booking.mutate()}
        />
      </div>
    </div>
  );
}
