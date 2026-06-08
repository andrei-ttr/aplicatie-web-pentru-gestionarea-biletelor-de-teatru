import "./BookingPage.css";
import { useEffect, useState } from "react";
import { Link, useNavigate, useParams, useSearchParams } from "react-router-dom";
import Navbar from "../components/Navbar";
import Footer from "../components/Footer";

function BookingPage() {
  const { id } = useParams();
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();

  const [spectacol, setSpectacol] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const [selectedDate, setSelectedDate] = useState(searchParams.get("data") || "");
  const [selectedTime, setSelectedTime] = useState(searchParams.get("ora") || "");
  const [selectedSeats, setSelectedSeats] = useState([]);

  const [occupiedSeats, setOccupiedSeats] = useState([]);
  const [availabilityLoading, setAvailabilityLoading] = useState(false);
  const [availabilityError, setAvailabilityError] = useState("");

  const randuri = ["A", "B", "C", "D", "E"];
  const locuriPeRand = 8;
  const pretBilet = 45;

  useEffect(() => {
    async function fetchShow() {
      try {
        setLoading(true);
        setError("");

        const response = await fetch(`http://localhost:5000/api/shows/${id}`);
        const data = await response.json();

        if (!response.ok) {
          throw new Error(
            data.message || "Spectacolul nu a putut fi încărcat."
          );
        }

        setSpectacol(data);
      } catch (err) {
        setError(err.message || "A apărut o eroare la încărcarea spectacolului.");
      } finally {
        setLoading(false);
      }
    }

    fetchShow();
  }, [id]);

  useEffect(() => {
    if (!spectacol?._id || !selectedDate || !selectedTime) {
      setOccupiedSeats([]);
      setAvailabilityError("");
      return;
    }

    async function fetchAvailability() {
      try {
        setAvailabilityLoading(true);
        setAvailabilityError("");

        console.log(
          `http://localhost:5000/api/shows/${spectacol._id}/availability?data=${encodeURIComponent(
            selectedDate
          )}&ora=${encodeURIComponent(selectedTime)}`
        );

        const response = await fetch(
          `http://localhost:5000/api/shows/${spectacol._id}/availability?data=${encodeURIComponent(
            selectedDate
          )}&ora=${encodeURIComponent(selectedTime)}`
        );

        const data = await response.json();

        if (!response.ok) {
          throw new Error(
            data.message || "Disponibilitatea locurilor nu a putut fi încărcată."
          );
        }

        setOccupiedSeats(data.occupiedSeats || []);
      } catch (err) {
        setOccupiedSeats([]);
        setAvailabilityError(
          err.message || "A apărut o eroare la încărcarea locurilor ocupate."
        );
        console.error("Availability fetch error:", err);
      } finally {
        setAvailabilityLoading(false);
      }
    }

    fetchAvailability();
  }, [spectacol?._id, selectedDate, selectedTime]);

  useEffect(() => {
    setSelectedSeats((prev) =>
      prev.filter((seat) => !occupiedSeats.includes(seat))
    );
  }, [occupiedSeats]);

  const total = selectedSeats.length * pretBilet;
  const isContinueDisabled =
    !selectedDate || !selectedTime || selectedSeats.length === 0;

  const handleDateSelect = (date) => {
    setSelectedDate(date);
    setSelectedTime("");
    setSelectedSeats([]);
    setOccupiedSeats([]);
    setAvailabilityError("");
  };

  const handleTimeSelect = (time) => {
    setSelectedTime(time);
    setSelectedSeats([]);
  };

  const handleSeatClick = (seatId) => {
    if (!selectedDate || !selectedTime) return;
    if (occupiedSeats.includes(seatId)) return;

    setSelectedSeats((prev) =>
      prev.includes(seatId)
        ? prev.filter((seat) => seat !== seatId)
        : [...prev, seatId]
    );
  };

  const handleContinue = () => {
    if (isContinueDisabled || !spectacol) return;

    navigate(
      `/spectacole/${spectacol._id}/sumar?data=${encodeURIComponent(
        selectedDate
      )}&ora=${encodeURIComponent(selectedTime)}&locuri=${encodeURIComponent(
        selectedSeats.join(",")
      )}`
    );
  };

  if (loading) {
    return (
      <div className="app">
        <Navbar />
        <main className="booking-page">
          <section className="booking-empty-state">
            <h1>Se încarcă...</h1>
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
        <main className="booking-page">
          <section className="booking-empty-state">
            <h1>Rezervare</h1>
            <p>{error || "Spectacolul nu a fost găsit."}</p>
            <Link to="/spectacole" className="secondary-btn link-button">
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

      <main className="booking-page">
        <section className="booking-hero">
          <h1>Rezervare bilete</h1>
        </section>

        <section className="booking-layout">
          <div className="booking-left">
            <div className="booking-show-box">
              <h2>{spectacol.titlu}</h2>
              <p>
                <strong>Locație:</strong> {spectacol.locatie}
              </p>
              <p>
                <strong>Data selectată:</strong>{" "}
                {selectedDate || "Nicio dată selectată"}
              </p>
              <p>
                <strong>Ora selectată:</strong>{" "}
                {selectedTime || "Nicio oră selectată"}
              </p>
            </div>

            <div className="booking-seat-card">
              <div className="booking-screen">SCENĂ</div>

              <div className="booking-seat-legend">
                <div className="booking-legend-item">
                  <span className="seat-legend available" />
                  <span>Disponibil</span>
                </div>
                <div className="booking-legend-item">
                  <span className="seat-legend selected" />
                  <span>Selectat</span>
                </div>
                <div className="booking-legend-item">
                  <span className="seat-legend occupied" />
                  <span>Ocupat</span>
                </div>
              </div>

              {!selectedDate || !selectedTime ? (
                <p className="booking-helper-text">
                  Selectează mai întâi data și ora pentru a vedea locurile
                  disponibile.
                </p>
              ) : availabilityLoading ? (
                <p className="booking-helper-text">
                  Se încarcă locurile ocupate...
                </p>
              ) : (
                <>
                  {availabilityError && (
                    <p className="booking-error-text">{availabilityError}</p>
                  )}

                  <div className="booking-seat-map">
                    {randuri.map((rand) => (
                      <div key={rand} className="booking-seat-row">
                        <span className="booking-row-label">{rand}</span>

                        <div className="booking-row-seats">
                          {Array.from({ length: locuriPeRand }, (_, index) => {
                            const seatId = `${rand}${index + 1}`;
                            const isOccupied = occupiedSeats.includes(seatId);
                            const isSelected = selectedSeats.includes(seatId);

                            return (
                              <button
                                key={seatId}
                                type="button"
                                className={`booking-seat ${isOccupied
                                    ? "occupied"
                                    : isSelected
                                      ? "selected"
                                      : "available"
                                  }`}
                                onClick={() => handleSeatClick(seatId)}
                                disabled={isOccupied}
                              >
                                {index + 1}
                              </button>
                            );
                          })}
                        </div>
                      </div>
                    ))}
                  </div>
                </>
              )}
            </div>
          </div>

          <div className="booking-right">
            <div className="booking-selection-card">
              <h3>Alege data</h3>
              <div className="booking-options-row">
                {(spectacol.dateDisponibile || []).map((date) => (
                  <button
                    key={date}
                    type="button"
                    className={`booking-option-btn ${selectedDate === date ? "active" : ""
                      }`}
                    onClick={() => handleDateSelect(date)}
                  >
                    {date}
                  </button>
                ))}
              </div>

              <h3>Alege ora</h3>
              <div className="booking-options-row">
                {(spectacol.oreDisponibile || []).map((time) => (
                  <button
                    key={time}
                    type="button"
                    className={`booking-option-btn ${selectedTime === time ? "active" : ""
                      }`}
                    onClick={() => handleTimeSelect(time)}
                    disabled={!selectedDate}
                  >
                    {time}
                  </button>
                ))}
              </div>
            </div>

            <div className="booking-summary-card">
              <h3>Sumar rezervare</h3>

              <p>
                <strong>Spectacol:</strong> {spectacol.titlu}
              </p>
              <p>
                <strong>Data:</strong> {selectedDate || "-"}
              </p>
              <p>
                <strong>Ora:</strong> {selectedTime || "-"}
              </p>
              <p>
                <strong>Preț / bilet:</strong> {pretBilet} lei
              </p>

              <div className="booking-summary-seats">
                <h4>Locuri selectate</h4>
                <p>
                  {selectedSeats.length > 0
                    ? selectedSeats.join(", ")
                    : "Niciun loc selectat"}
                </p>
              </div>

              <div className="booking-summary-total">
                <span>Total</span>
                <strong>{total} lei</strong>
              </div>

              <div className="booking-actions">
                <Link
                  to={`/spectacole/${spectacol._id}`}
                  className="secondary-btn link-button"
                >
                  Înapoi la detalii
                </Link>

                <button
                  type="button"
                  className="primary-btn"
                  disabled={isContinueDisabled}
                  onClick={handleContinue}
                >
                  Continuă
                </button>
              </div>
            </div>
          </div>
        </section>
      </main>

      <Footer />
    </div>
  );
}

export default BookingPage;