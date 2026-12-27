import { useQuery } from '@tanstack/react-query'
import { useParams } from 'react-router-dom'
import { getEvent } from '../api'
import { EventPhoto } from '../components/events/EventPhoto'
import { formatDate } from '../utils/formatDate'
import { SeatMap } from '../components/seats/SeatMap'

export function EventPage() {
  // The address is /events/:eventId, so useParams() gives us that part as text
  const params = useParams()
  const eventId = Number(params.eventId)

  const { data: event, isPending, isError } = useQuery({
    queryKey: ['event', eventId],
    queryFn: () => getEvent(eventId),
  })

  if (isPending) return <p className="p-10 text-center">Loading event...</p>
  if (isError) return <p className="p-10 text-center text-danger">Could not load this event.</p>

  return (
    <>
      <section className="relative overflow-hidden bg-ink text-white">
        <EventPhoto eventId={eventId} className="animate-slow-zoom" />
        <div className="absolute inset-0 bg-linear-to-t from-ink via-ink/50 to-ink/10" />
        <div className="relative mx-auto max-w-6xl animate-rise px-4 pt-32 pb-24">
          <h1 className="text-5xl leading-none font-extrabold tracking-tight sm:text-7xl">{event.name}</h1>
          <p className="mt-4 text-lg">{event.venue}</p>
          <p className="text-lg">{formatDate(event.starts_at)}</p>
        </div>
      </section>
      {/* The negative margin pulls the seat map up over the photo */}
      <div className="relative mx-auto -mt-12 max-w-6xl px-4 pb-14">
        <SeatMap key={eventId} eventId={eventId} />
      </div>
    </>
  )
}
