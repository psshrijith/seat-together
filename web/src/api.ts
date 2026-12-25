import type { Event, Seat } from './types'

async function getJson<T>(path: string): Promise<T> {
  const response = await fetch(`/api${path}`)
  if (!response.ok) throw new Error(`Request failed (${response.status})`)
  return response.json()
}

export const getEvent = (eventId: number) => getJson<Event>(`/events/${eventId}`)

export const getSeats = (eventId: number) => getJson<Seat[]>(`/events/${eventId}/seats`)
