import { useMutation, useQueryClient } from '@tanstack/react-query'
import { useState, type FormEvent } from 'react'
import { useLocation, useNavigate } from 'react-router-dom'
import { logIn, signUp } from './api'
import { TheatrePanel } from './TheatrePanel'

const inputStyle = 'mt-1 block w-full rounded-lg border border-line bg-card p-3 lg:mt-2 lg:rounded-xl lg:p-5'

export function LoginForm() {
  const [isNewUser, setIsNewUser] = useState(false)
  const [isPasswordVisible, setIsPasswordVisible] = useState(false)
  const [name, setName] = useState('')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')

  const navigate = useNavigate()
  const location = useLocation()
  const queryClient = useQueryClient()
  const login = useMutation({
    mutationFn: () => (isNewUser ? signUp(name, email, password) : logIn(email, password)),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['me'] })
      queryClient.invalidateQueries({ queryKey: ['seats'] })
      // Go back to the page they came from
      navigate(location.state?.from ?? '/')
    },
  })

  function handleSubmit(event: FormEvent) {
    event.preventDefault()
    login.mutate()
  }

  function switchForm() {
    setIsNewUser(!isNewUser)
    login.reset()
  }

  return (
    <main className="grid min-h-dvh grid-rows-[auto_1fr] bg-card md:grid-cols-[2fr_3fr] md:grid-rows-1 lg:grid-cols-[1fr_2fr]">
      <TheatrePanel />

      <form onSubmit={handleSubmit} className="mx-auto flex w-full max-w-3xl flex-col gap-4 px-6 py-10 md:justify-center md:px-10 lg:gap-6 lg:px-16 lg:text-xl">
        <div className="mb-2">
          <h1 className="text-3xl font-extrabold lg:text-6xl tracking-tight">{isNewUser ? 'Create your account' : 'Welcome back'}</h1>
          <p className="mt-1 text-muted lg:mt-3">
            {isNewUser ? 'It takes a minute, then you can book.' : 'Log in to book and pay for your seats.'}
          </p>
        </div>

        {isNewUser && (
          <label className="font-bold">
            Name
            <input
              value={name}
              onChange={(e) => setName(e.target.value)}
              required
              autoComplete="name"
              className={`${inputStyle} font-normal`}
            />
          </label>
        )}
        <label className="font-bold">
          Email
          <input
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            required
            autoComplete="email"
            className={`${inputStyle} font-normal`}
          />
        </label>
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
            onChange={(e) => setPassword(e.target.value)}
            required
            minLength={isNewUser ? 8 : undefined}
            autoComplete={isNewUser ? 'new-password' : 'current-password'}
            aria-describedby={isNewUser ? 'password-hint' : undefined}
            className={inputStyle}
          />
          {isNewUser && <p id="password-hint" className="mt-1 text-sm text-muted lg:mt-2 lg:text-base">Use at least 8 characters.</p>}
        </div>

        {login.isError && (
          <p role="alert" className="rounded-lg bg-danger/10 p-3 text-danger">{login.error.message}</p>
        )}

        <button
          disabled={login.isPending}
          className="mt-2 rounded-lg bg-brand px-6 py-3 font-bold text-white lg:rounded-xl lg:py-5 disabled:opacity-40"
        >
          {login.isPending ? 'One moment...' : isNewUser ? 'Sign up' : 'Log in'}
        </button>
        <p className="text-center text-muted">
          {isNewUser ? 'Already have an account?' : 'New here?'}{' '}
          <button type="button" onClick={switchForm} className="font-bold text-brand underline underline-offset-4">
            {isNewUser ? 'Log in' : 'Create an account'}
          </button>
        </p>
      </form>
    </main>
  )
}
