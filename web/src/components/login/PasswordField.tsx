import { useState } from 'react'
import { inputStyle } from '../../constants'
import type { PasswordFieldProps } from '../../types'

export function PasswordField({ password, isNewUser, onChange }: PasswordFieldProps) {
  const [isPasswordVisible, setIsPasswordVisible] = useState(false)

  return (
    <div>
      <div className="flex items-baseline justify-between">
        <label htmlFor="password" className="font-bold">Password</label>
        <button
          type="button"
          onClick={() => setIsPasswordVisible(!isPasswordVisible)}
          className="text-brand underline underline-offset-4"
        >
          {isPasswordVisible ? 'Hide password' : 'Show password'}
        </button>
      </div>
      <input
        id="password"
        type={isPasswordVisible ? 'text' : 'password'}
        value={password}
        onChange={(e) => onChange(e.target.value)}
        required
        minLength={isNewUser ? 8 : undefined}
        autoComplete={isNewUser ? 'new-password' : 'current-password'}
        aria-describedby={isNewUser ? 'password-hint' : undefined}
        className={inputStyle}
      />
      {isNewUser && <p id="password-hint" className="mt-1 text-sm text-muted lg:mt-2 lg:text-base">Use at least 8 characters.</p>}
    </div>
  )
}
