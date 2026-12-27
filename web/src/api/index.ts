import type { Booking, Event, EventSummary, Seat, User } from "../types";

async function getJson<T>(path: string): Promise<T> {
  const response = await fetch(`/api${path}`);
  if (!response.ok) throw new Error(`Request failed (${response.status})`);
  return response.json();
}

export const getEvents = () => getJson<EventSummary[]>("/events");

export const getEvent = (eventId: number) => getJson<Event>(`/events/${eventId}`);

export const getSeats = (eventId: number) => getJson<Seat[]>(`/events/${eventId}/seats`);

async function postJson<T>(path: string, data: unknown = {}): Promise<T> {
  const response = await fetch(`/api${path}`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(data),
  });
  const body = await response.json().catch(() => null);
  if (!response.ok) throw new Error(body?.error ?? "Something went wrong. Please try again.");
  return body;
}

export const bookSeats = (eventId: number, seatIds: number[]) =>
  postJson<{ heldSeatIds: number[] }>(`/events/${eventId}/bookings`, { seatIds });

export const payForSeats = (eventId: number) =>
  postJson<{ bookingId: number }>(`/events/${eventId}/pay`);

export const getBookings = () => getJson<Booking[]>("/bookings");

export const logIn = (email: string, password: string) =>
  postJson<User>("/auth/login", { email, password });

export const signUp = (name: string, email: string, password: string) =>
  postJson<User>("/auth/signup", { name, email, password });

export const logOut = () => postJson<null>("/auth/logout");

// Who is logged in? null means nobody
export async function getMe(): Promise<User | null> {
  const response = await fetch("/api/auth/me");
  if (response.status === 401) return null;
  if (!response.ok) throw new Error(`Request failed (${response.status})`);
  return response.json();
}
