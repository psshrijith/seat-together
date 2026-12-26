import { Logo } from './Logo'

// A small hall, drawn as text: "o" is a seat and "x" is one of the friends' seats
const rows = ['ooooo', 'oxxxo', 'ooooo']

export function TheatrePanel() {
  return (
    <div className="flex flex-col items-center gap-6 bg-ink px-6 pt-6 pb-8 text-white md:justify-between md:gap-10 md:p-8 lg:p-10">
      <div className="w-full">
        <Logo />
      </div>
      <div aria-hidden="true" className="w-full max-w-md">
        <div className="mx-auto h-5 w-4/5 rounded-b-[50%] bg-white/90" />
        {/* The light falling from the stage */}
        <div className="mx-auto h-8 w-full bg-linear-to-b from-white/25 to-transparent [clip-path:polygon(12%_0,88%_0,100%_100%,0_100%)] md:h-20" />
        <div className="space-y-2">
          {rows.map((row, rowIndex) => (
            <div key={rowIndex} className="flex justify-center gap-2">
              {[...row].map((seat, seatIndex) => (
                <span
                  key={seatIndex}
                  className={`h-7 w-8 rounded-t-lg rounded-b-sm md:h-9 md:w-9 lg:h-11 lg:w-12 ${seat === 'x' ? 'bg-pick' : 'bg-white/15'}`}
                />
              ))}
            </div>
          ))}
        </div>
      </div>
      <div className="hidden w-full max-w-md md:block">
        <p className="text-3xl leading-tight font-extrabold tracking-tight">Find your seats before someone else does.</p>
        <p className="mt-4 text-lg text-white/75">Pick them, and we'll hold them for 10 minutes while you pay.</p>
      </div>
    </div>
  )
}
