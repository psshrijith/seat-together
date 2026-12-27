import { useQuery } from "@tanstack/react-query";
import { Link, useLocation } from "react-router-dom";
import { getMe } from "../../api";
import { navButton } from "../../constants";
import { AccountMenu } from "./AccountMenu";
import { NavItem } from "./NavItem";

export function AccountBar() {
  const { pathname } = useLocation();
  const { data: user, isPending, isError } = useQuery({ queryKey: ["me"], queryFn: getMe });

  if (isPending) return null;
  if (isError) return <p>Could not check your login.</p>;

  return (
    <nav aria-label="Main" className="flex items-center gap-1 sm:gap-2">
      {/* On a phone the logo already leads home, so this link would only take space */}
      <div className="hidden sm:block">
        <NavItem to="/" label="Events" />
      </div>
      {user ? (
        <>
          <NavItem to="/tickets" label="My tickets" />
          <AccountMenu user={user} />
        </>
      ) : (
        <Link
          to="/login"
          state={{ from: pathname }}
          className={`${navButton} bg-pick text-ink hover:bg-white`}
        >
          Log in
        </Link>
      )}
    </nav>
  );
}
