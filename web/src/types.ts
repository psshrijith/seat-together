// Data from the server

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

// Component props

export type EventProps = {
  event: EventSummary
}

export type EventPhotoProps = {
  eventId: number
  className?: string
}

export type TicketProps = {
  booking: Booking
}

export type PasswordFieldProps = {
  password: string
  isNewUser: boolean
  onChange: (password: string) => void
}

export type SeatMapProps = {
  eventId: number
}

export type SeatGridProps = {
  seats: Seat[]
  selectedIds: number[]
  onToggle: (seatId: number) => void
}

export type SeatButtonProps = {
  seat: Seat
  isSelected: boolean
  onClick: () => void
}

export type LegendItemProps = {
  look: string
  label: string
}

export type HeldSeatsProps = {
  seats: Seat[]
  isPaying: boolean
  onPay: () => void
}

export type PaymentMessageProps = {
  error: Error | null
  isPaid: boolean
}

export type SelectedSeatsProps = {
  seats: Seat[]
  isBooking: boolean
  error: Error | null
  onBook: () => void
}
