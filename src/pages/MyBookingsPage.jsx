import "./MyBookingsPage.css";
import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import Navbar from "../components/Navbar";
import Footer from "../components/Footer";

function MyBookingsPage() {
  const [bookings, setBookings] = useState([]);
  const [loggedInUser, setLoggedInUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [cancellingId, setCancellingId] = useState("");
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");

  useEffect(() => {
    const storedUser = localStorage.getItem("cortinaUser");
    const parsedUser = storedUser ? JSON.parse(storedUser) : null;
    setLoggedInUser(parsedUser);

    if (!parsedUser?._id) {
      setLoading(false);
      return;
    }

    async function fetchBookings() {
      try {
        const response = await fetch(
          `http://localhost:5000/api/bookings/user/${parsedUser._id}`
        );

        const data = await response.json();

        if (!response.ok) {
          throw new Error(data.message || "Rezervările nu au putut fi încărcate.");
        }

        setBookings(data);
      } catch (err) {
        setError(err.message || "A apărut o eroare la încărcarea rezervărilor.");
      } finally {
        setLoading(false);
      }
    }

    fetchBookings();
  }, []);

  const handleCancelBooking = async (bookingId) => {
    if (!loggedInUser?._id) return;

    const confirmed = window.confirm(
      "Sigur vrei să anulezi această rezervare?"
    );

    if (!confirmed) return;

    try {
      setCancellingId(bookingId);
      setError("");
      setMessage("");

      const response = await fetch(
        `http://localhost:5000/api/bookings/${bookingId}/cancel`,
        {
          method: "PATCH",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            userId: loggedInUser._id,
          }),
        }
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Rezervarea nu a putut fi anulată.");
      }

      setBookings((prev) =>
        prev.map((booking) => (booking._id === bookingId ? data : booking))
      );

      setMessage("Rezervarea a fost anulată.");
    } catch (err) {
      setError(err.message || "A apărut o eroare la anularea rezervării.");
    } finally {
      setCancellingId("");
    }
  };

  if (loading) {
    return (
      <div className="app">
        <Navbar />
        <main className="my-bookings-page">
          <section className="my-bookings-empty">
            <h1>Se încarcă...</h1>
            <p>Te rugăm să aștepți câteva momente.</p>
          </section>
        </main>
        <Footer />
      </div>
    );
  }

  if (!loggedInUser) {
    return (
      <div className="app">
        <Navbar />
        <main className="my-bookings-page">
          <section className="my-bookings-empty">
            <h1>Rezervările mele</h1>
            <p>Trebuie să fii autentificat pentru a vedea această pagină.</p>
            <Link to="/autentificare" className="primary-btn link-button">
              Continuă spre autentificare
            </Link>
          </section>
        </main>
        <Footer />
      </div>
    );
  }

  return (
    <div className="app">
      <Navbar />

      <main className="my-bookings-page">
        <section className="my-bookings-hero">
          <h1>Rezervările mele</h1>
          <p>Aici poți vedea toate rezervările salvate pentru contul tău.</p>
        </section>

        <section className="my-bookings-content">
          {message && <p className="my-bookings-success">{message}</p>}
          {error && <p className="my-bookings-error">{error}</p>}

          {bookings.length === 0 ? (
            <div className="my-bookings-empty-card">
              <h2>Nu ai rezervări încă</h2>
              <p>După ce faci o rezervare, aceasta va apărea aici.</p>
              <Link to="/spectacole" className="primary-btn link-button">
                Vezi spectacole
              </Link>
            </div>
          ) : (
            <div className="my-bookings-grid">
              {bookings.map((booking) => (
                <article className="my-booking-card" key={booking._id}>
                  <div className="my-booking-header">
                    <h2>{booking.titluSpectacol}</h2>
                    <span className={`booking-status status-${booking.status}`}>
                      {booking.status === "pending"
                        ? "În așteptare"
                        : booking.status === "confirmed"
                          ? "Confirmată"
                          : booking.status === "cancelled"
                            ? "Anulată"
                            : booking.status}
                    </span>
                  </div>

                  <div className="my-booking-info-grid">
                    <div className="my-booking-info-box">
                      <span>Data</span>{" "}
                      <strong>{booking.data}</strong>
                    </div>

                    <div className="my-booking-info-box">
                      <span>Ora</span>{" "}
                      <strong>{booking.ora}</strong>
                    </div>

                    <div className="my-booking-info-box">
                      <span>Locuri</span>{" "}
                      <strong>{booking.locuri.join(", ")}</strong>
                    </div>

                    <div className="my-booking-info-box">
                      <span>Total</span>{" "}
                      <strong>{booking.total} lei</strong>
                    </div>

                    <div className="my-booking-info-box">
                      <span>Locație</span>{" "}
                      <strong>{booking.locatie || "Locație indisponibilă"}</strong>
                    </div>
                  </div>

                  <p className="my-booking-created">
                    Cod rezervare: <strong>{booking.codRezervare || "—"}</strong>
                  </p>

                  <p className="my-booking-created">
                    Rezervare creată la:{" "}
                    {new Date(booking.createdAt).toLocaleString("ro-RO")}
                  </p>

                  {booking.status !== "cancelled" && (
                    <div className="my-booking-actions">
                      <button
                        type="button"
                        className="secondary-btn"
                        disabled={cancellingId === booking._id}
                        onClick={() => handleCancelBooking(booking._id)}
                      >
                        {cancellingId === booking._id
                          ? "Se anulează..."
                          : "Anulează rezervarea"}
                      </button>
                    </div>
                  )}
                </article>
              ))}
            </div>
          )}
        </section>
      </main>

      <Footer />
    </div>
  );
}

export default MyBookingsPage;