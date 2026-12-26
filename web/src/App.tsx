import { Outlet, Route, Routes } from 'react-router-dom'
import { AccountBar } from './AccountBar'
import { EventPage } from './EventPage'
import { HomePage } from './HomePage'
import { LoginForm } from './LoginForm'
import { Logo } from './Logo'

export default function App() {
  return (
    <Routes>
      {/* Login fills the whole screen. Every other page gets the header */}
      <Route path="/login" element={<LoginForm />} />
      <Route element={<PageWithHeader />}>
        <Route path="/" element={<HomePage />} />
        <Route path="/events/:eventId" element={<EventPage />} />
        <Route path="*" element={<p className="p-10 text-center">Page not found.</p>} />
      </Route>
    </Routes>
  )
}

function PageWithHeader() {
  return (
    <>
      <header className="bg-ink text-white">
        <div className="mx-auto flex h-18 max-w-6xl items-center justify-between gap-4 px-4">
          <Logo />
          <AccountBar />
        </div>
      </header>
      <main>
        {/* The matching page from the routes above goes here */}
        <Outlet />
      </main>
    </>
  )
}
