import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import type { Seat } from "../../types";
import { SeatButton } from "./SeatButton";

const freeSeat: Seat = {
  id: 1,
  event_id: 1,
  seat_number: "A1",
  price: 500,
  status: "available",
  is_mine: false,
};

test("a free seat shows its price and can be clicked", async () => {
  const onClick = jest.fn();
  render(<SeatButton seat={freeSeat} isSelected={false} onClick={onClick} />);

  await userEvent.click(screen.getByRole("button", { name: /A1.*₹500/ }));

  expect(onClick).toHaveBeenCalledTimes(1);
});

test("a seat held by someone else shows Taken and can't be clicked", async () => {
  const onClick = jest.fn();
  render(
    <SeatButton seat={{ ...freeSeat, status: "held" }} isSelected={false} onClick={onClick} />,
  );

  const button = screen.getByRole("button", { name: /Taken/ });
  await userEvent.click(button);

  expect(button).toBeDisabled();
  expect(onClick).not.toHaveBeenCalled();
});

test("a seat held by me shows Yours", () => {
  render(
    <SeatButton
      seat={{ ...freeSeat, status: "held", is_mine: true }}
      isSelected={false}
      onClick={jest.fn()}
    />,
  );

  expect(screen.getByRole("button", { name: /Yours/ })).toBeDisabled();
});
