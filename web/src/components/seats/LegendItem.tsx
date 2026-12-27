import type { LegendItemProps } from "../../types";

export function LegendItem({ look, label }: LegendItemProps) {
  return (
    <li className="flex items-center gap-2">
      <span className={`size-5 rounded-t-md rounded-b-xs border-2 ${look} shadow-none`} />
      {label}
    </li>
  );
}
