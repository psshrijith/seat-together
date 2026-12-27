import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { Link, useLocation } from 'react-router-dom'
import { getMe, logOut } from '../../api'

export function AccountBar() {
  const { pathname } = useLocation()
  const queryClient = useQueryClient()
  const { data: user, isPending, isError } = useQuery({ queryKey: ['me'], queryFn: getMe })
  const logout = useMutation({
    mutationFn: logOut,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['me'] })
      queryClient.invalidateQueries({ queryKey: ['seats'] })
    },
  })

  if (isPending) return null
  if (isError) return <p>Could not check your login.</p>
  if (!user) {
    return (
      <Link to="/login" state={{ from: pathname }} className="rounded-lg bg-white px-4 py-2 font-bold text-ink">
        Log in
      </Link>
    )
  }

  return (
    <div className="flex min-w-0 items-center gap-4">
      <p className="hidden truncate sm:block">Hi, {user.name}</p>
      <Link to="/tickets" className="shrink-0 underline underline-offset-4">My tickets</Link>
      <button onClick={() => logout.mutate()} disabled={logout.isPending} className="shrink-0 underline underline-offset-4">
        Log out
      </button>
    </div>
  )
}
