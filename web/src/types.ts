export type Event = {
  id: number
  name: string
  venue: string
  starts_at: string
}

export type EventSummary = Event & {
  from_price: number | null
  seats_left: number
}

export type Seat = {
  id: number
  event_id: number
  seat_number: string
  price: number
  status: 'available' | 'held' | 'sold'
  is_mine: boolean
}

export type User = {
  id: number
  name: string
  email: string
}

export type Booking = {
  id: number
  amount: number
  event_id: number
  name: string
  venue: string
  starts_at: string
  seat_numbers: string[]
}
