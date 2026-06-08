import "./ShowDetails.css";
import { useEffect, useState } from "react";
import { useParams, Link } from "react-router-dom";
import Navbar from "../components/Navbar";
import Footer from "../components/Footer";

function ShowDetails() {
  const { id } = useParams();

  const [spectacol, setSpectacol] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const [selectedDate, setSelectedDate] = useState("");
  const [selectedTime, setSelectedTime] = useState("");

  useEffect(() => {
    async function fetchShow() {
      try {
        const response = await fetch(`http://localhost:5000/api/shows/${id}`);

        if (!response.ok) {
          throw new Error("Spectacolul nu a putut fi încărcat.");
        }

        const data = await response.json();
        setSpectacol(data);

        // no default selections
        setSelectedDate("");
        setSelectedTime("");
      } catch (err) {
        setError("A apărut o eroare la încărcarea spectacolului.");
      } finally {
        setLoading(false);
      }
    }

    fetchShow();
  }, [id]);

  const handleDateSelect = (data) => {
    setSelectedDate(data);
    setSelectedTime("");
  };

  const isContinueDisabled = !selectedDate || !selectedTime;

  if (loading) {
    return (
      <div className="app">
        <Navbar />
        <main className="show-details-page">
          <section className="show-details-empty">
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
        <main className="show-details-page">
          <section className="show-details-empty">
            <h1>Spectacolul nu a fost găsit</h1>
            <p>{error || "Te rugăm să revii la lista de spectacole disponibile."}</p>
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

      <main className="show-details-page">
        <section className="show-details-section">
          <div className="show-details-top-layout">
            <div className="show-details-image">
              <img src={spectacol.imagine} alt={spectacol.titlu} />
            </div>

            <div className="show-details-content">
              <h1>{spectacol.titlu}</h1>

              <p className="show-details-description">{spectacol.descriere}</p>

              <span className="show-badge">{spectacol.gen}</span>

              <div className="show-meta">
                <div className="show-meta-card">
                  <span className="meta-label">Locație</span>
                  <strong>{spectacol.locatie}</strong>
                </div>

                <div className="show-meta-card">
                  <span className="meta-label">Durată</span>
                  <strong>{spectacol.durata}</strong>
                </div>
              </div>
            </div>
          </div>

          <div className="show-booking-card">
            <div className="selection-group">
              <h2>Alege data</h2>
              <div className="selection-options">
                {spectacol.dateDisponibile?.map((data) => (
                  <button
                    key={data}
                    type="button"
                    className={`option-btn ${selectedDate === data ? "active" : ""}`}
                    onClick={() => handleDateSelect(data)}
                  >
                    {data}
                  </button>
                ))}
              </div>
            </div>

            <div className="selection-group">
              <h2>Alege ora</h2>
              <div className="selection-options">
                {spectacol.oreDisponibile?.map((ora) => (
                  <button
                    key={ora}
                    type="button"
                    className={`option-btn ${selectedTime === ora ? "active" : ""}`}
                    onClick={() => setSelectedTime(ora)}
                    disabled={!selectedDate}
                  >
                    {ora}
                  </button>
                ))}
              </div>
            </div>

            <div className="selected-summary">
              <p>
                <strong>Data selectată:</strong>{" "}
                {selectedDate || "Nicio dată selectată"}
              </p>
              <p>
                <strong>Ora selectată:</strong>{" "}
                {selectedTime || "Nicio oră selectată"}
              </p>
            </div>

            <div className="show-details-actions">
              <Link to="/spectacole" className="secondary-btn link-button">
                Înapoi
              </Link>

              <Link
                to={
                  isContinueDisabled
                    ? "#"
                    : `/spectacole/${spectacol._id}/rezervare?data=${encodeURIComponent(
                        selectedDate
                      )}&ora=${encodeURIComponent(selectedTime)}`
                }
                className={`primary-btn link-button ${
                  isContinueDisabled ? "disabled-link" : ""
                }`}
                onClick={(e) => {
                  if (isContinueDisabled) {
                    e.preventDefault();
                  }
                }}
              >
                Continuă rezervarea
              </Link>
            </div>
          </div>
        </section>
      </main>

      <Footer />
    </div>
  );
}

export default ShowDetails;