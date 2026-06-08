import "./PaymentPage.css";
import { useEffect, useMemo, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { loadStripe } from "@stripe/stripe-js";
import { Elements } from "@stripe/react-stripe-js";
import Navbar from "../components/Navbar";
import Footer from "../components/Footer";
import StripePaymentForm from "../components/StripePaymentForm";

const stripePromise = loadStripe(import.meta.env.VITE_STRIPE_PUBLISHABLE_KEY);

function PaymentPage() {
  const { bookingId } = useParams();

  const [user, setUser] = useState(null);
  const [booking, setBooking] = useState(null);
  const [clientSecret, setClientSecret] = useState("");
  const [loading, setLoading] = useState(true);
  const [initializingPayment, setInitializingPayment] = useState(false);
  const [error, setError] = useState("");
  const [saveCardForFuture, setSaveCardForFuture] = useState(false);

  useEffect(() => {
    const storedUser = localStorage.getItem("cortinaUser");
    const parsedUser = storedUser ? JSON.parse(storedUser) : null;
    setUser(parsedUser);

    if (!parsedUser?._id || !bookingId) {
      setLoading(false);
      return;
    }

    async function fetchBooking() {
      try {
        const response = await fetch(
          `http://localhost:5000/api/bookings/${bookingId}?userId=${parsedUser._id}`
        );

        const data = await response.json();

        if (!response.ok) {
          throw new Error(data.message || "Rezervarea nu a putut fi încărcată.");
        }

        setBooking(data);
      } catch (err) {
        setError(err.message || "A apărut o eroare.");
      } finally {
        setLoading(false);
      }
    }

    fetchBooking();
  }, [bookingId]);

  useEffect(() => {
    if (!user?._id || !booking?._id || booking.status !== "pending") return;

    async function createPaymentIntent() {
      try {
        setInitializingPayment(true);
        setError("");

        const response = await fetch(
          "http://localhost:5000/api/payments/create-payment-intent",
          {
            method: "POST",
            headers: {
              "Content-Type": "application/json",
            },
            body: JSON.stringify({
              bookingId: booking._id,
              userId: user._id,
              saveCardForFuture,
            }),
          }
        );

        const data = await response.json();

        if (!response.ok) {
          throw new Error(
            data.message || "Intenția de plată nu a putut fi creată."
          );
        }

        setClientSecret(data.clientSecret);
      } catch (err) {
        setError(err.message || "A apărut o eroare la inițializarea plății.");
      } finally {
        setInitializingPayment(false);
      }
    }

    createPaymentIntent();
  }, [booking, user]);

  const reservationCode = booking?.codRezervare || "—";
  const isPending = booking?.status === "pending";
  const isConfirmed = booking?.status === "confirmed";
  const isCancelled = booking?.status === "cancelled";

  const elementsOptions = useMemo(() => {
    if (!clientSecret) return null;

    return {
      clientSecret,
      appearance: {
        theme: "stripe",
      },
    };
  }, [clientSecret]);

  if (loading) {
    return (
      <div className="app">
        <Navbar />
        <main className="payment-page">
          <section className="payment-ticket">
            <h1>Se încarcă...</h1>
          </section>
        </main>
        <Footer />
      </div>
    );
  }

  if (!user) {
    return (
      <div className="app">
        <Navbar />
        <main className="payment-page">
          <section className="payment-ticket">
            <h1>Plată rezervare</h1>
            <p>Trebuie să fii autentificat pentru a continua.</p>
            <Link to="/autentificare" className="primary-btn link-button">
              Continuă spre autentificare
            </Link>
          </section>
        </main>
        <Footer />
      </div>
    );
  }

  if (!booking) {
    return (
      <div className="app">
        <Navbar />
        <main className="payment-page">
          <section className="payment-ticket">
            <h1>Plată rezervare</h1>
            <p>{error || "Rezervarea nu a fost găsită."}</p>
          </section>
        </main>
        <Footer />
      </div>
    );
  }

  return (
    <div className="app">
      <Navbar />

      <main className="payment-page">
        <section className="payment-ticket">
          <div className="payment-top">
            <div
              className={`payment-badge ${
                isConfirmed ? "success" : isCancelled ? "cancelled" : ""
              }`}
            >
              {isPending
                ? "Confirmarea plății"
                : isConfirmed
                ? "Rezervare confirmată"
                : "Plată anulată"}
            </div>

            <div className="payment-code-box">
              <span>Cod rezervare</span>
              <strong>{reservationCode}</strong>
            </div>
          </div>

          <h1>
            {isPending
              ? "Finalizare plată"
              : isConfirmed
              ? "Confirmare rezervare"
              : "Rezervare anulată"}
          </h1>

          <p className="payment-subtitle">
            {isPending
              ? "Ultimul pas înainte de a-ți asigura locurile la spectacol."
              : isConfirmed
              ? "Rezervarea ta a fost confirmată cu succes."
              : "Plata a fost anulată. Rezervarea a rămas în sistem cu status anulat."}
          </p>

          <div className="payment-divider" />

          <div className="payment-main">
            <div className="payment-show-box">
              <span className="payment-label">Spectacol</span>
              <h2>{booking.titluSpectacol}</h2>
              <p>{booking.locatie || "Locație indisponibilă"}</p>
              <p>
                {booking.data} • {booking.ora}
              </p>
            </div>

            <div className="payment-total-box">
              <span>{isPending ? "Total de plată" : "Total"}</span>
              <strong>{booking.total} lei</strong>
            </div>
          </div>

          <div className="payment-summary">
            <div className="payment-summary-item">
              <span>Data</span>
              <strong>{booking.data}</strong>
            </div>

            <div className="payment-summary-item">
              <span>Ora</span>
              <strong>{booking.ora}</strong>
            </div>

            <div className="payment-summary-item">
              <span>Locuri</span>
              <strong>{booking.locuri.join(", ")}</strong>
            </div>

            <div className="payment-summary-item">
              <span>Preț bilet</span>
              <strong>{booking.pretBilet} lei</strong>
            </div>

            <div className="payment-summary-item">
              <span>Total</span>
              <strong>{booking.total} lei</strong>
            </div>

            <div className="payment-summary-item">
              <span>Status</span>
              <strong>
                {booking.status === "pending"
                  ? "În așteptare"
                  : booking.status === "confirmed"
                    ? "Confirmată"
                    : booking.status === "cancelled"
                      ? "Anulată"
                      : booking.status}
              </strong>
            </div>
          </div>

          <div className="payment-divider" />

          <div className="payment-note">
            <p>
              {isPending
                ? " După finalizarea plății, vei primi o confirmare pe email cu detaliile rezervării."
                : isConfirmed
                ? "Poți găsi această rezervare în secțiunea „Rezervările mele”."
                : "Poți reveni în secțiunea „Rezervările mele” pentru a verifica istoricul rezervării."}
            </p>
          </div>

          {error && <p className="payment-error">{error}</p>}

          {isPending && (
            <label className="save-card-checkbox">
              <input
                type="checkbox"
                checked={saveCardForFuture}
                onChange={(e) => setSaveCardForFuture(e.target.checked)}
              />
              Salvează cardul pentru plăți viitoare
            </label>
          )}

          {isPending ? (
            initializingPayment ? (
              <p className="payment-loading-inline">Se inițializează plata...</p>
            ) : elementsOptions ? (
              <Elements stripe={stripePromise} options={elementsOptions}>
                <StripePaymentForm
                  booking={booking}
                  user={user}
                  onBookingUpdated={setBooking}
                />
              </Elements>
            ) : null
          ) : (
            <div className="payment-actions">
              <Link to="/rezervarile-mele" className="primary-btn link-button">
                Vezi rezervările mele
              </Link>

              <Link to="/spectacole" className="secondary-btn link-button">
                Înapoi la spectacole
              </Link>
            </div>
          )}
        </section>
      </main>

      <Footer />
    </div>
  );
}

export default PaymentPage;