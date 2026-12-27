import type { EventPhotoProps } from "../../types";

// Fills its parent, so the parent needs "relative" and "overflow-hidden".
// If an event has no photo, the parent's background color shows instead
export function EventPhoto({ eventId, className = "" }: EventPhotoProps) {
  return (
    <img
      src={`/event-photos/${eventId}.jpg`}
      alt=""
      onError={(e) => {
        e.currentTarget.hidden = true;
      }}
      className={`absolute inset-0 size-full object-cover ${className}`}
    />
  );
}
