import type { EventProps } from "../../types";

export function Availability({ event }: EventProps) {
  if (event.seats_left === 0) return "Sold out";
  return `From ₹${event.from_price}, ${event.seats_left} ${event.seats_left === 1 ? "seat" : "seats"} left`;
}
