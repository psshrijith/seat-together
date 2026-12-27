import { render, screen } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import { PaymentMessage } from "./PaymentMessage";

test("closing the payment window says the seats are still held", () => {
  render(<PaymentMessage error={null} result={{ status: "cancelled", amount: 500 }} />);

  expect(screen.getByRole("status")).toHaveTextContent("You haven't paid yet");
});

test("a refund shows the full amount", () => {
  render(<PaymentMessage error={null} result={{ status: "refunded", amount: 1000 }} />);

  expect(screen.getByRole("alert")).toHaveTextContent("returning the full ₹1000");
});

test("a finished payment links to the tickets", () => {
  render(
    <MemoryRouter>
      <PaymentMessage error={null} result={{ status: "paid", amount: 500 }} />
    </MemoryRouter>,
  );

  expect(screen.getByRole("link", { name: "See my tickets" })).toHaveAttribute("href", "/tickets");
});
