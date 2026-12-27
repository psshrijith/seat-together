import { useQuery } from "@tanstack/react-query";
import { Link } from "react-router-dom";
import { getBookings, getMe } from "../api";
import { Ticket } from "../components/tickets/Ticket";
import { Loading } from "../components/layout/Loading";

export function TicketsPage() {
  const { data: user, isPending: isCheckingUser } = useQuery({ queryKey: ["me"], queryFn: getMe });
  const {
    data: bookings,
    isPending,
    isError,
  } = useQuery({
    // The user's id is in the label, so two people on one computer never see each other's tickets
    queryKey: ["bookings", user?.id],
    queryFn: getBookings,
    enabled: Boolean(user),
  });

  return (
    <div className="mx-auto max-w-4xl px-4 py-14">
      <h1 className="mb-8 text-5xl font-extrabold tracking-tight">My tickets</h1>
      {!user && !isCheckingUser ? (
        <p>
          <Link
            to="/login"
            state={{ from: "/tickets" }}
            className="font-bold text-brand underline underline-offset-4"
          >
            Log in
          </Link>{" "}
          to see your tickets.
        </p>
      ) : isError ? (
        <p className="text-danger">Could not load your tickets.</p>
      ) : isPending ? (
        <Loading label="Loading your tickets" />
      ) : bookings.length === 0 ? (
        <p>
          No tickets yet.{" "}
          <Link to="/" className="font-bold text-brand underline underline-offset-4">
            Find an event
          </Link>
        </p>
      ) : (
        <ul className="space-y-6">
          {bookings.map((booking, index) => (
            <li
              key={booking.id}
              className="animate-rise"
              style={{ animationDelay: `${index * 120}ms` }}
            >
              <Ticket booking={booking} />
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
