import type { TicketCardProps } from "../../types";

// A paper ticket: a dashed line and two round cuts split it from its footer
export function TicketCard({ look, children, footer }: TicketCardProps) {
  return (
    <div className={`ticket animate-rise overflow-hidden rounded-2xl text-ink ${look}`}>
      <div className="p-6">{children}</div>
      <div className="relative border-t-2 border-dashed border-ink/30">
        <span className="absolute -top-3 -left-3 size-6 rounded-full bg-ink" />
        <span className="absolute -top-3 -right-3 size-6 rounded-full bg-ink" />
      </div>
      <div className="p-6">{footer}</div>
    </div>
  );
}
