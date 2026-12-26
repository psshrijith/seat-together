import type { Event, Seat } from './types'

async function getJson<T>(path: string): Promise<T> {
  const response = await fetch(`/api${path}`)
  if (!response.ok) throw new Error(`Request failed (${response.status})`)
  return response.json()
}

export const getEvent = (eventId: number) => getJson<Event>(`/events/${eventId}`)

export const getSeats = (eventId: number) => getJson<Seat[]>(`/events/${eventId}/seats`)

export async function bookSeats(eventId: number, seatIds: number[]) {
  const response = await fetch(`/api/events/${eventId}/bookings`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ seatIds }),
  })
  if (!response.ok) {
    const body = await response.json().catch(() => null)
    throw new Error(body?.error ?? 'Booking failed. Please try again.')
  }
  return response.json()
}
