import type { TheatrePanelProps } from "../../types";
import { EventPhoto } from "../events/EventPhoto";
import { Logo } from "../layout/Logo";

// Three friends' seats under the photo light up as the form is filled in
export function TheatrePanel({ litSeats }: TheatrePanelProps) {
  return (
    <div className="relative flex h-64 flex-col justify-between overflow-hidden rounded-3xl p-6 md:h-auto md:p-10">
      <EventPhoto eventId={7} className="animate-slow-zoom object-[50%_35%]" />
      <div className="absolute inset-0 bg-linear-to-t from-ink via-ink/20 to-ink/30" />
      <div className="absolute inset-0 rounded-3xl border border-white/15" />

      <div className="relative self-start">
        <Logo />
      </div>

      <div className="relative">
        <div aria-hidden="true" className="flex gap-2 md:gap-3">
          {[1, 2, 3].map((seat) => (
            <span
              key={seat}
              className={`h-8 w-10 rounded-t-lg rounded-b-sm border transition duration-700 md:h-12 md:w-14 md:rounded-t-xl ${
                seat <= litSeats
                  ? "border-pick bg-pick shadow-[0_0_40px] shadow-pick/60"
                  : "border-white/50 bg-ink/50"
              }`}
            />
          ))}
        </div>
        <p className="mt-8 hidden max-w-md text-4xl text-balance leading-none font-extrabold tracking-tight md:block lg:text-5xl">
          Find your seats before someone else does.
        </p>
      </div>
    </div>
  );
}
