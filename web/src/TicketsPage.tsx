import { useQuery } from '@tanstack/react-query'
import { Link } from 'react-router-dom'
import { getBookings, getMe } from './api'
import { EventPhoto } from './EventPhoto'
import { formatDate } from './formatDate'
import type { Booking } from './types'

export function TicketsPage() {
  const { data: user, isPending: isCheckingUser } = useQuery({ queryKey: ['me'], queryFn: getMe })
  const { data: bookings, isPending, isError } = useQuery({
    // The user's id is in the label, so two people on one computer never see each other's tickets
    queryKey: ['bookings', user?.id],
    queryFn: getBookings,
    enabled: Boolean(user),
  })

  return (
    <div className="mx-auto max-w-4xl px-4 py-14">
      <h1 className="mb-8 text-5xl font-extrabold tracking-tight">My tickets</h1>
      {!user && !isCheckingUser ? (
        <p>
          <Link to="/login" state={{ from: '/tickets' }} className="font-bold text-brand underline underline-offset-4">Log in</Link>{' '}
          to see your tickets.
        </p>
      ) : isError ? (
        <p className="text-danger">Could not load your tickets.</p>
      ) : isPending ? (
        <p>Loading your tickets...</p>
      ) : bookings.length === 0 ? (
        <p>
          No tickets yet.{' '}
          <Link to="/" className="font-bold text-brand underline underline-offset-4">Find an event</Link>
        </p>
      ) : (
        <ul className="space-y-6">
          {bookings.map((booking, index) => (
            <li key={booking.id} className="animate-rise" style={{ animationDelay: `${index * 120}ms` }}>
              <Ticket booking={booking} />
            </li>
          ))}
        </ul>
      )}
    </div>
  )
}

function Ticket({ booking }: { booking: Booking }) {
  return (
    <article className="grid overflow-hidden rounded-2xl bg-card sm:grid-cols-[14rem_1fr_auto]">
      <div className="relative h-36 overflow-hidden bg-ink sm:h-auto">
        <EventPhoto eventId={booking.event_id} />
      </div>
      <div className="p-6">
        <h2 className="text-2xl font-bold">{booking.name}</h2>
        <p className="mt-1 text-muted">{booking.venue}</p>
        <p className="text-muted">{formatDate(booking.starts_at)}</p>
        <p className="mt-4">Paid ₹{booking.amount}</p>
      </div>
      <div className="flex flex-col justify-center border-t-2 border-dashed border-line bg-pick px-8 py-5 sm:border-t-0 sm:border-l-2 sm:text-center">
        <p>{booking.seat_numbers.length === 1 ? 'Seat' : 'Seats'}</p>
        <p className="text-3xl font-extrabold">{booking.seat_numbers.join(', ')}</p>
      </div>
    </article>
  )
}
