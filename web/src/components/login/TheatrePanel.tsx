import { theatreRows } from "../../constants";
import type { TheatrePanelProps } from "../../types";
import { EventPhoto } from "../events/EventPhoto";
import { Logo } from "../layout/Logo";

// The photo is the stage, and the seats below it light up as the form is filled in
export function TheatrePanel({ litSeats }: TheatrePanelProps) {
  function getLook(seat: string, seatIndex: number) {
    if (seat === "o") return "border-transparent bg-white/15";
    // The friends' seats start at index 1
    const isLit = seatIndex <= litSeats;
    return isLit ? "border-pick bg-pick shadow-[0_0_36px] shadow-pick/60" : "border-pick/70 bg-ink";
  }

  return (
    <div className="relative flex flex-col justify-between gap-16 overflow-hidden bg-ink p-6 text-white md:p-10 lg:p-12">
      <div className="absolute inset-x-0 top-0 h-full overflow-hidden md:h-3/5">
        <EventPhoto eventId={1} className="animate-slow-zoom" />
        <div className="absolute inset-0 bg-linear-to-t from-ink via-ink/40 to-ink/30" />
      </div>

      <div className="relative">
        <Logo />
      </div>

      <div className="relative">
        <div aria-hidden="true" className="space-y-2 md:space-y-3">
          {theatreRows.map((row, rowIndex) => (
            <div key={rowIndex} className="flex justify-center gap-2 md:gap-3">
              {[...row].map((seat, seatIndex) => (
                <span
                  key={seatIndex}
                  className={`h-7 w-9 rounded-t-lg rounded-b-sm border-2 transition duration-500 md:h-12 md:w-14 md:rounded-t-xl lg:h-14 lg:w-16 ${getLook(seat, seatIndex)}`}
                />
              ))}
            </div>
          ))}
        </div>
        <div className="hidden md:block">
          <p className="mt-12 max-w-lg text-4xl leading-none font-extrabold tracking-tight lg:text-5xl">
            Find your seats before someone else does.
          </p>
          <p className="mt-4 max-w-lg text-lg text-white/80">
            Pick them, and we'll hold them for 10 minutes while you pay.
          </p>
        </div>
      </div>
    </div>
  );
}
