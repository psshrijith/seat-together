import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { getMe, logOut } from './api'
import { LoginForm } from './LoginForm'

export function AccountBar() {
  const queryClient = useQueryClient()
  const { data: user, isPending, isError } = useQuery({ queryKey: ['me'], queryFn: getMe })
  const logout = useMutation({
    mutationFn: logOut,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['me'] })
      queryClient.invalidateQueries({ queryKey: ['seats'] })
    },
  })

  if (isPending) return <p className="mb-8">Checking who you are...</p>
  if (isError) return <p className="mb-8 text-red-700">Could not check your login.</p>
  if (!user) return <LoginForm />

  return (
    <div className="mb-8 flex items-center justify-between border-b pb-4">
      <p>Hi, {user.name}</p>
      <button onClick={() => logout.mutate()} disabled={logout.isPending} className="underline">
        Log out
      </button>
    </div>
  )
}
