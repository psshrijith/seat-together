import { Link, Route, Routes } from 'react-router-dom'
import { AccountBar } from './AccountBar'
import { EventPage } from './EventPage'
import { HomePage } from './HomePage'

export default function App() {
  return (
    <main className="mx-auto max-w-2xl p-8">
      <Link to="/" className="mb-6 block font-bold text-emerald-700">SeatTogether</Link>
      <AccountBar />
      <Routes>
        <Route path="/" element={<HomePage />} />
        <Route path="/events/:eventId" element={<EventPage />} />
        <Route path="*" element={<p>Page not found.</p>} />
      </Routes>
    </main>
  )
}
