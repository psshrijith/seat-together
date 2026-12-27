import type { FormSwitchProps } from "../../types";

const base = "relative rounded-lg py-3 font-bold transition-colors";

export function FormSwitch({ isNewUser, onChange }: FormSwitchProps) {
  return (
    <div className="relative grid grid-cols-2 rounded-xl bg-page p-1">
      {/* The white box that slides behind the chosen button */}
      <span
        className={`absolute inset-y-1 left-1 w-[calc(50%-0.25rem)] rounded-lg bg-card shadow-sm transition-transform duration-300 ${isNewUser ? "translate-x-full" : ""}`}
      />
      <button
        type="button"
        aria-pressed={!isNewUser}
        onClick={() => onChange(false)}
        className={`${base} ${isNewUser ? "text-muted" : ""}`}
      >
        Log in
      </button>
      <button
        type="button"
        aria-pressed={isNewUser}
        onClick={() => onChange(true)}
        className={`${base} ${isNewUser ? "" : "text-muted"}`}
      >
        Sign up
      </button>
    </div>
  );
}
