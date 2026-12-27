import { Outlet } from "react-router-dom";
import { AccountBar } from "./AccountBar";
import { Logo } from "./Logo";

export function PageWithHeader() {
  return (
    <>
      <header className="sticky top-0 z-10 border-b border-white/10 bg-ink/70 backdrop-blur-lg">
        <div className="mx-auto flex h-18 max-w-6xl items-center justify-between gap-4 px-4">
          <Logo />
          <AccountBar />
        </div>
      </header>
      <main>
        <Outlet />
      </main>
    </>
  );
}
