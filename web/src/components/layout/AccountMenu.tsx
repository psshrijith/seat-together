import { useMutation, useQueryClient } from "@tanstack/react-query";
import { useNavigate } from "react-router-dom";
import { logOut } from "../../api";
import type { AccountMenuProps } from "../../types";

export function AccountMenu({ user }: AccountMenuProps) {
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const logout = useMutation({
    mutationFn: logOut,
    onSuccess: () => {
      // We already know the answer to "who is logged in?": nobody
      queryClient.setQueryData(["me"], null);
      queryClient.invalidateQueries({ queryKey: ["seats"] });
      navigate("/login");
    },
  });

  return (
    <>
      <button
        popoverTarget="account-menu"
        aria-label="Your account"
        className="ml-2 size-10 shrink-0 rounded-full bg-pick text-lg font-extrabold text-ink uppercase transition hover:bg-white"
      >
        {user.name[0]}
      </button>

      {/* "popover" makes the browser open it, and close it on Escape or a click outside */}
      <div
        id="account-menu"
        popover="auto"
        className="account-menu fixed top-20 w-72 rounded-2xl bg-card p-2 text-ink shadow-xl shadow-black/40"
      >
        <div className="p-4">
          <p className="truncate text-xl font-extrabold tracking-tight">{user.name}</p>
          <p className="truncate text-muted">{user.email}</p>
        </div>
        <button
          onClick={() => logout.mutate()}
          disabled={logout.isPending}
          className="w-full rounded-xl p-4 text-left font-bold transition hover:bg-page"
        >
          {logout.isPending ? "Logging out..." : "Log out"}
        </button>
        {logout.isError && (
          <p role="alert" className="p-4 text-danger">
            {logout.error.message}
          </p>
        )}
      </div>
    </>
  );
}
