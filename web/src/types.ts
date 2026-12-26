export type Event = {
  id: number
  name: string
  venue: string
  starts_at: string
}

export type Seat = {
  id: number
  event_id: number
  seat_number: string
  price: number
  status: 'available' | 'held' | 'sold'
}
