import "./App.css";
import { BrowserRouter, Routes, Route } from "react-router-dom";
import ScrollToTop from "./components/ScrollToTop";
import Home from "./pages/Home";
import Shows from "./pages/Shows";
import ShowDetails from "./pages/ShowDetails";
import BookingPage from "./pages/BookingPage";
import SummaryPage from "./pages/SummaryPage";
import About from "./pages/About";
import Contact from "./pages/Contact";
import LoginPage from "./pages/LoginPage";
import RegisterPage from "./pages/RegisterPage";
import MyBookingsPage from "./pages/MyBookingsPage";
import ProtectedRoute from "./components/ProtectedRoute";
import AccountPage from "./pages/AccountPage";
import AdminRoute from "./components/AdminRoute";
import AdminPage from "./pages/AdminPage";
import AdminShowsPage from "./pages/AdminShowsPage";
import AdminBookingsPage from "./pages/AdminBookingsPage";
import AdminUsersPage from "./pages/AdminUsersPage";
import PaymentPage from "./pages/PaymentPage";

function App() {
  return (
    <BrowserRouter>
      <ScrollToTop />

      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/spectacole" element={<Shows />} />
        <Route path="/spectacole/:id" element={<ShowDetails />} />
        <Route path="/spectacole/:id/rezervare" element={<BookingPage />} />
        <Route path="/spectacole/:id/sumar" element={<SummaryPage />} />
        <Route path="/despre" element={<About />} />
        <Route path="/contact" element={<Contact />} />
        <Route path="/autentificare" element={<LoginPage />} />
        <Route path="/inregistrare" element={<RegisterPage />} />
        <Route path="/plata/:bookingId" element={<PaymentPage />} />
        <Route
          path="/rezervarile-mele"
          element={
            <ProtectedRoute>
              <MyBookingsPage />
            </ProtectedRoute>
          }
        />
        <Route
          path="/contul-meu"
          element={
            <ProtectedRoute>
              <AccountPage />
            </ProtectedRoute>
          }
        />
        <Route
          path="/admin"
          element={
            <AdminRoute>
              <AdminPage />
            </AdminRoute>
          }
        />

        <Route
          path="/admin/spectacole"
          element={
            <AdminRoute>
              <AdminShowsPage />
            </AdminRoute>
          }
        />

        <Route
          path="/admin/rezervari"
          element={
            <AdminRoute>
              <AdminBookingsPage />
            </AdminRoute>
          }
        />

        <Route
          path="/admin/utilizatori"
          element={
            <AdminRoute>
              <AdminUsersPage />
            </AdminRoute>
          }
        />
      </Routes>
    </BrowserRouter>
  );
}

export default App;