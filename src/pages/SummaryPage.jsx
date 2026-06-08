import "./SummaryPage.css";
import { useEffect, useState } from "react";
import { Link, useNavigate, useParams, useSearchParams } from "react-router-dom";
import Navbar from "../components/Navbar";
import Footer from "../components/Footer";

function SummaryPage() {
  const { id } = useParams();
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();

  const selectedDate = searchParams.get("data") || "";
  const selectedTime = searchParams.get("ora") || "";
  const selectedSeatsParam = searchParams.get("locuri") || "";

  const locuriSelectate = selectedSeatsParam
    ? selectedSeatsParam.split(",").filter(Boolean)
    : [];

  const [spectacol, setSpectacol] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const [saving, setSaving] = useState(false);
  const [saveMessage, setSaveMessage] = useState("");
  const [saveError, setSaveError] = useState("");

  const pretBilet = 45;
  const total = locuriSelectate.length * pretBilet;
  const isContinueDisabled = locuriSelectate.length === 0;

  const [loggedInUser, setLoggedInUser] = useState(null);

  useEffect(() => {
    async function fetchShow() {
      try {
        const response = await fetch(`http://localhost:5000/api/shows/${id}`);

        if (!response.ok) {
          throw new Error("Spectacolul nu a putut fi încărcat.");
        }

        const data = await response.json();
        setSpectacol(data);
      } catch (err) {
        setError("A apărut o eroare la încărcarea spectacolului.");
      } finally {
        setLoading(false);
      }
    }

    fetchShow();
  }, [id]);

  useEffect(() => {
  const storedUser = localStorage.getItem("cortinaUser");
  setLoggedInUser(storedUser ? JSON.parse(storedUser) : null);
}, []);

  const handleContinueToPayment = async () => {
  if (!spectacol || isContinueDisabled) return;

  if (!loggedInUser?._id) {
    setSaveError("Trebuie să fii autentificat pentru a continua.");
    setSaveMessage("");
    return;
  }

  try {
    setSaving(true);
    setSaveMessage("");
    setSaveError("");

    const response = await fetch("http://localhost:5000/api/bookings", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        showId: spectacol._id,
        userId: loggedInUser._id,
        titluSpectacol: spectacol.titlu,
        locatie: spectacol.locatie,
        data: selectedDate,
        ora: selectedTime,
        locuri: locuriSelectate,
        pretBilet,
        total,
      }),
    });

    const data = await response.json();

    if (!response.ok) {
      throw new Error(data.message || "Rezervarea nu a putut fi salvată.");
    }

    navigate(`/plata/${data._id}`);
  } catch (err) {
    setSaveError(err.message || "A apărut o eroare la salvare.");
  } finally {
    setSaving(false);
  }
};
  if (loading) {
    return (
      <div className="app">
        <Navbar />
        <main className="summary-page">
          <section className="summary-empty">
            <h1>Se încarcă...</h1>
            <p>Te rugăm să aștepți câteva momente.</p>
          </section>
        </main>
        <Footer />
      </div>
    );
  }

  if (error || !spectacol) {
    return (
      <div className="app">
        <Navbar />
        <main className="summary-page">
          <section className="summary-empty">
            <h1>Rezervarea nu poate fi afișată</h1>
            <p>{error || "Spectacolul selectat nu a fost găsit."}</p>
            <Link to="/spectacole" className="primary-btn link-button">
              Înapoi la spectacole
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

      <main className="summary-page">
        <section className="summary-section">
          <h1>Sumar rezervare</h1>

          <div className="summary-layout">
            <div className="summary-main-card">
              <h2>{spectacol.titlu}</h2>
              <p className="summary-description">{spectacol.descriere}</p>

              <div className="summary-details-grid">
                <div className="summary-detail-box">
                  <span className="summary-label">Locație</span>
                  <strong>{spectacol.locatie}</strong>
                </div>

                <div className="summary-detail-box">
                  <span className="summary-label">Data</span>
                  <strong>{selectedDate || "Neselectată"}</strong>
                </div>

                <div className="summary-detail-box">
                  <span className="summary-label">Ora</span>
                  <strong>{selectedTime || "Neselectată"}</strong>
                </div>

                <div className="summary-detail-box">
                  <span className="summary-label">Durată</span>
                  <strong>{spectacol.durata}</strong>
                </div>
              </div>

              <div className="summary-seats-card">
                <h3>Locuri selectate</h3>
                {locuriSelectate.length > 0 ? (
                  <div className="summary-seats-list">
                    {locuriSelectate.map((loc) => (
                      <span key={loc} className="seat-pill">
                        {loc}
                      </span>
                    ))}
                  </div>
                ) : (
                  <p>Niciun loc selectat.</p>
                )}
              </div>
            </div>

            <aside className="summary-sidebar">
              <div className="summary-sidebar-card">
                <h2>Detalii plată</h2>

                <div className="summary-price-row">
                  <span>Preț bilet</span>
                  <strong>{pretBilet} lei</strong>
                </div>

                <div className="summary-price-row">
                  <span>Număr locuri</span>
                  <strong>{locuriSelectate.length}</strong>
                </div>

                <div className="summary-total-row">
                  <span>Total</span>
                  <strong>{total} lei</strong>
                </div>
                {!loggedInUser && (
                  <p className="save-error">
                    Trebuie să fii autentificat pentru a salva rezervarea.
                  </p>
                )}
                <div className="summary-actions">
                  <Link
                    to={`/spectacole/${spectacol._id}/rezervare?data=${encodeURIComponent(
                      selectedDate
                    )}&ora=${encodeURIComponent(selectedTime)}`}
                    className="secondary-btn link-button"
                  >
                    Înapoi la rezervare
                  </Link>

                  <button
                    className="primary-btn"
                    disabled={isContinueDisabled || saving}
                    onClick={handleContinueToPayment}
                  >
                    {saving ? "Se procesează..." : "Continuă la plată"}
                  </button>

                  {!loggedInUser && (
                    <Link to="/autentificare" className="primary-btn link-button">
                      Continuă spre autentificare
                    </Link>
                  )}
                </div>
                {saveMessage && <p className="save-success">{saveMessage}</p>}
                {saveError && <p className="save-error">{saveError}</p>}
              </div>
            </aside>
          </div>
        </section>
      </main>

      <Footer />
    </div>
  );
}

export default SummaryPage;