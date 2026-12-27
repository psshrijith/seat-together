import { Route, Routes } from "react-router-dom";
import { EventPage } from "./pages/EventPage";
import { HomePage } from "./pages/HomePage";
import { LoginPage } from "./pages/LoginPage";
import { PageWithHeader } from "./components/layout/PageWithHeader";
import { TicketsPage } from "./pages/TicketsPage";

export default function App() {
  return (
    <Routes>
      <Route path="/login" element={<LoginPage />} />
      <Route element={<PageWithHeader />}>
        <Route path="/" element={<HomePage />} />
        <Route path="/events/:eventId" element={<EventPage />} />
        <Route path="/tickets" element={<TicketsPage />} />
        <Route path="*" element={<p className="p-10 text-center">Page not found.</p>} />
      </Route>
    </Routes>
  );
}
