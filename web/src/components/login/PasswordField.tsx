import { useState } from "react";
import { inputStyle } from "../../constants";
import type { PasswordFieldProps } from "../../types";

export function PasswordField({ password, isNewUser, onChange }: PasswordFieldProps) {
  const [isPasswordVisible, setIsPasswordVisible] = useState(false);

  return (
    <div>
      <label htmlFor="password" className="text-white/70">
        Password
      </label>
      <div className="relative">
        <input
          id="password"
          type={isPasswordVisible ? "text" : "password"}
          value={password}
          onChange={(e) => onChange(e.target.value)}
          required
          minLength={isNewUser ? 8 : undefined}
          autoComplete={isNewUser ? "new-password" : "current-password"}
          aria-describedby={isNewUser ? "password-hint" : undefined}
          className={`${inputStyle} pr-20`}
        />
        <button
          type="button"
          aria-label={isPasswordVisible ? "Hide password" : "Show password"}
          onClick={() => setIsPasswordVisible(!isPasswordVisible)}
          className="absolute inset-y-2 right-0 rounded-lg px-3 font-bold text-white/70 transition-colors hover:text-pick"
        >
          {isPasswordVisible ? "Hide" : "Show"}
        </button>
      </div>
      {isNewUser && (
        <p id="password-hint" className="mt-3 text-white/70">
          Use at least 8 characters.
        </p>
      )}
    </div>
  );
}
