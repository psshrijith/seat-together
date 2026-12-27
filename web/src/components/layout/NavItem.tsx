import { NavLink } from "react-router-dom";
import { navButton } from "../../constants";
import type { NavItemProps } from "../../types";

// NavLink tells us if its page is the one that is open now
export function NavItem({ to, label }: NavItemProps) {
  return (
    <NavLink
      to={to}
      end
      className={({ isActive }) =>
        `${navButton} block ${isActive ? "bg-white/15 text-pick" : "text-white/80 hover:bg-white/10 hover:text-white"}`
      }
    >
      {label}
    </NavLink>
  );
}
