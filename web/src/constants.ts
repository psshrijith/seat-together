export const mainButton =
  "w-full rounded-xl bg-brand px-6 py-4 text-lg font-bold text-white transition enabled:hover:bg-ink enabled:active:scale-98 disabled:opacity-40";

export const inputStyle =
  "mt-2 block w-full rounded-xl border-2 border-transparent bg-page p-4 text-lg font-normal transition focus:bg-card";

export const navButton = "shrink-0 rounded-lg px-4 py-2 font-bold transition";

export const seatLooks = {
  available: "border-white/40 bg-white/10 text-white",
  selected: "border-pick bg-pick text-ink shadow-[0_0_32px] shadow-pick/50",
  mine: "border-white bg-white text-brand",
  taken: "border-white/20 border-dashed bg-transparent text-white/60",
};

// A small hall, drawn as text: "o" is a seat and "x" is one of the friends' seats
export const theatreRows = ["ooooo", "oxxxo", "ooooo"];

export const loadingJokes = [
  "Sorry, excuse me, sorry, coming through...",
  "Is this seat taken? What about this one?",
  "Asking the tall person to sit down...",
  "Stepping over someone's popcorn...",
];
