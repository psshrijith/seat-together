import type { FormSwitchProps } from "../../types";

const base = "py-3 text-lg font-bold transition-colors";

export function FormSwitch({ isNewUser, onChange }: FormSwitchProps) {
  return (
    <div className="relative grid grid-cols-2 border-b border-white/20">
      <button
        type="button"
        aria-pressed={!isNewUser}
        onClick={() => onChange(false)}
        className={`${base} ${isNewUser ? "text-white/60 hover:text-white" : ""}`}
      >
        Log in
      </button>
      <button
        type="button"
        aria-pressed={isNewUser}
        onClick={() => onChange(true)}
        className={`${base} ${isNewUser ? "" : "text-white/60 hover:text-white"}`}
      >
        Sign up
      </button>
      {/* The yellow line that slides under the chosen button */}
      <span
        className={`absolute -bottom-px left-0 h-0.5 w-1/2 bg-pick transition-transform duration-500 ${isNewUser ? "translate-x-full" : ""}`}
      />
    </div>
  );
}
