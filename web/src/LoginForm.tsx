import { useMutation, useQueryClient } from '@tanstack/react-query'
import { useState, type FormEvent } from 'react'
import { logIn, signUp } from './api'

const inputStyle = 'mt-1 block w-full rounded border p-2'

export function LoginForm() {
  const [isNewUser, setIsNewUser] = useState(false)
  const [name, setName] = useState('')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')

  const queryClient = useQueryClient()
  const login = useMutation({
    mutationFn: () => (isNewUser ? signUp(name, email, password) : logIn(email, password)),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['me'] })
      queryClient.invalidateQueries({ queryKey: ['seats'] })
    },
  })

  function handleSubmit(event: FormEvent) {
    event.preventDefault()
    login.mutate()
  }

  return (
    <form onSubmit={handleSubmit} className="mb-8 space-y-3 rounded border p-4">
      <h2 className="text-lg font-bold">{isNewUser ? 'Create an account' : 'Log in'}</h2>
      {isNewUser && (
        <label className="block">
          Name
          <input value={name} onChange={(e) => setName(e.target.value)} required autoComplete="name" className={inputStyle} />
        </label>
      )}
      <label className="block">
        Email
        <input type="email" value={email} onChange={(e) => setEmail(e.target.value)} required autoComplete="email" className={inputStyle} />
      </label>
      <label className="block">
        Password
        <input
          type="password"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          required
          autoComplete={isNewUser ? 'new-password' : 'current-password'}
          className={inputStyle}
        />
      </label>
      {login.isError && <p role="alert" className="text-red-700">{login.error.message}</p>}
      <button disabled={login.isPending} className="rounded bg-emerald-700 px-4 py-2 text-white disabled:opacity-40">
        {isNewUser ? 'Sign up' : 'Log in'}
      </button>
      <button type="button" onClick={() => setIsNewUser(!isNewUser)} className="ml-4 underline">
        {isNewUser ? 'I already have an account' : 'Create an account'}
      </button>
    </form>
  )
}
