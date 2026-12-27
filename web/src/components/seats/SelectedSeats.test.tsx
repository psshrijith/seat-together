import { render, screen } from "@testing-library/react";
import type { Seat } from "../../types";
import { SelectedSeats } from "./SelectedSeats";

const makeSeat = (id: number, seat_number: string, price: number): Seat => ({
  id,
  event_id: 1,
  seat_number,
  price,
  status: "available",
  is_mine: false,
});

test("adds up the prices of the picked seats", () => {
  const seats = [makeSeat(1, "A1", 500), makeSeat(2, "B1", 300)];
  render(<SelectedSeats seats={seats} isBooking={false} error={null} onBook={jest.fn()} />);

  expect(screen.getByText("₹800")).toBeInTheDocument();
  expect(screen.getByRole("button", { name: "Book 2 seats" })).toBeEnabled();
});

test("can't book when no seat is picked", () => {
  render(<SelectedSeats seats={[]} isBooking={false} error={null} onBook={jest.fn()} />);

  expect(screen.getByRole("button", { name: "Book" })).toBeDisabled();
});

test("shows the error when booking fails", () => {
  const error = new Error("Someone already took one of these seats");
  render(<SelectedSeats seats={[]} isBooking={false} error={error} onBook={jest.fn()} />);

  expect(screen.getByRole("alert")).toHaveTextContent("Someone already took one of these seats");
});
