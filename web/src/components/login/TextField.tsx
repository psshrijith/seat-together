import { inputStyle } from "../../constants";
import type { TextFieldProps } from "../../types";

export function TextField({ label, type = "text", value, autoComplete, onChange }: TextFieldProps) {
  return (
    <label className="text-white/70">
      {label}
      <input
        type={type}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        required
        autoComplete={autoComplete}
        className={inputStyle}
      />
    </label>
  );
}
