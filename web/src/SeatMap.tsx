import { useQuery } from '@tanstack/react-query'
import { getSeats } from './api'

type SeatMapProps = {
  eventId: number
}

export function SeatMap({ eventId }: SeatMapProps) {
  const { data: seats, isPending, isError } = useQuery({
    queryKey: ['seats', eventId],
    queryFn: () => getSeats(eventId),
  })

  if (isPending) return <p>Loading seats...</p>
  if (isError) return <p className="text-red-700">Could not load the seats.</p>

  return (
    <div className="grid grid-cols-3 gap-3">
      {seats.map((seat) => (
        <button
          key={seat.id}
          disabled={seat.status === "sold"}
          className="rounded border p-4 disabled:opacity-40"
        >
          {seat.seat_number} ₹{seat.price}
        </button>
      ))}
    </div>
  )
}
