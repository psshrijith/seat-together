import { Link } from "react-router-dom";

export function Logo() {
  return (
    <Link to="/" className="text-xl font-extrabold tracking-tight">
      Seat<span className="text-pick">Together</span>
    </Link>
  );
}
