import { useEffect, useState } from "react";
import { loadingJokes } from "../../constants";
import type { LoadingProps } from "../../types";

// Someone hops along a row of seats, looking for theirs
export function Loading({ label }: LoadingProps) {
  const [jokeIndex, setJokeIndex] = useState(0);

  useEffect(() => {
    const timer = setInterval(() => setJokeIndex((index) => index + 1), 2500);
    return () => clearInterval(timer);
  }, []);

  return (
    <div role="status" className="flex animate-appear flex-col items-center px-4 py-20 text-center">
      <div aria-hidden="true" className="relative pt-10">
        <div className="absolute top-2 left-1 flex size-10 animate-seat-hop items-center justify-center gap-2 rounded-full bg-pick">
          <span className="h-2.5 w-1.5 rounded-full bg-ink" />
          <span className="h-2.5 w-1.5 rounded-full bg-ink" />
        </div>
        {/* These come later in the page, so they cover the person's chin */}
        <div className="relative flex gap-2">
          {[1, 2, 3, 4, 5].map((seat) => (
            <span key={seat} className="h-12 w-12 rounded-t-xl rounded-b-sm bg-brand" />
          ))}
        </div>
      </div>
      <p className="mt-8 text-2xl font-extrabold tracking-tight">{label}</p>
      <p aria-hidden="true" className="mt-1 text-lg">
        {loadingJokes[jokeIndex % loadingJokes.length]}
      </p>
    </div>
  );
}
