import "./AdminSectionPage.css";
import { useEffect, useMemo, useState } from "react";
import { useSearchParams } from "react-router-dom";
import Navbar from "../components/Navbar";
import Footer from "../components/Footer";
import AdminNav from "../components/AdminNav";

const ITEMS_PER_PAGE = 10;

function AdminBookingsPage() {
  const [bookings, setBookings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [updatingBookingId, setUpdatingBookingId] = useState("");
  const [bookingStatusFilter, setBookingStatusFilter] = useState("all");
  const [bookingSearch, setBookingSearch] = useState("");
  const [currentPage, setCurrentPage] = useState(1);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");
  const [searchParams] = useSearchParams();

  useEffect(() => {
    fetchBookings();
  }, []);

  useEffect(() => {
    const searchFromUrl = searchParams.get("search") || "";
    setBookingSearch(searchFromUrl);
    setCurrentPage(1);
  }, [searchParams]);

  const fetchBookings = async () => {
    try {
      setLoading(true);
      const response = await fetch("http://localhost:5000/api/bookings");

      if (!response.ok) {
        throw new Error("Rezervările nu au putut fi încărcate.");
      }

      const data = await response.json();
      setBookings(data);
    } catch {
      setError("A apărut o eroare la încărcarea rezervărilor.");
    } finally {
      setLoading(false);
    }
  };

  const filteredBookings = useMemo(() => {
    const search = bookingSearch.trim().toLowerCase();

    return bookings.filter((booking) => {
      const matchesStatus =
        bookingStatusFilter === "all" || booking.status === bookingStatusFilter;

      const userName = booking.userId?.nume?.toLowerCase() || "";
      const userEmail = booking.userId?.email?.toLowerCase() || "";
      const showTitle = booking.titluSpectacol?.toLowerCase() || "";
      const bookingCode = booking.codRezervare?.toLowerCase() || "";

      const matchesSearch =
        !search ||
        userName.includes(search) ||
        userEmail.includes(search) ||
        showTitle.includes(search) ||
        bookingCode.includes(search);

      return matchesStatus && matchesSearch;
    });
  }, [bookings, bookingStatusFilter, bookingSearch]);

  const totalPages = Math.max(
    1,
    Math.ceil(filteredBookings.length / ITEMS_PER_PAGE)
  );

  const paginatedBookings = useMemo(() => {
    const startIndex = (currentPage - 1) * ITEMS_PER_PAGE;
    return filteredBookings.slice(startIndex, startIndex + ITEMS_PER_PAGE);
  }, [filteredBookings, currentPage]);

  useEffect(() => {
    if (currentPage > totalPages) {
      setCurrentPage(totalPages);
    }
  }, [currentPage, totalPages]);

  useEffect(() => {
    setCurrentPage(1);
  }, [bookingStatusFilter, bookingSearch]);

  const handleBookingStatusChange = async (bookingId, status) => {
    try {
      setUpdatingBookingId(bookingId);
      setError("");
      setMessage("");

      const response = await fetch(
        `http://localhost:5000/api/admin/bookings/${bookingId}/status`,
        {
          method: "PATCH",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({ status }),
        }
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Statusul nu a putut fi actualizat.");
      }

      setBookings((prev) =>
        prev.map((booking) => (booking._id === bookingId ? data : booking))
      );
      setMessage("Statusul rezervării a fost actualizat.");
    } catch (err) {
      setError(err.message || "A apărut o eroare la actualizarea statusului.");
    } finally {
      setUpdatingBookingId("");
    }
  };

  return (
    <div className="app">
      <Navbar />

      <main className="admin-section-page">
        <section className="admin-section-hero">
          <h1>Administrare rezervări</h1>
          <p>Vizualizează și actualizează statusurile rezervărilor.</p>
          <AdminNav />
        </section>

        <section className="admin-section-content">
          <div className="admin-card">
            <div className="admin-section-header">
              <h2>Rezervări</h2>

              <div className="admin-bookings-toolbar">
                <input
                  type="text"
                  className="admin-search-input"
                  placeholder="Caută cod / utilizator / email / spectacol"
                  value={bookingSearch}
                  onChange={(e) => setBookingSearch(e.target.value)}
                />

                <select
                  className="admin-filter-select"
                  value={bookingStatusFilter}
                  onChange={(e) => setBookingStatusFilter(e.target.value)}
                >
                  <option value="all">Toate statusurile</option>
                  <option value="pending">În așteptare</option>
                  <option value="confirmed">Confirmat</option>
                  <option value="cancelled">Anulat</option>
                </select>
              </div>
            </div>

            {message && <p className="admin-success">{message}</p>}
            {error && <p className="admin-error">{error}</p>}

            {!loading && filteredBookings.length > 0 && (
              <div className="admin-pagination-summary">
                <span>
                  Pagina {currentPage} din {totalPages}
                </span>
                <span>{filteredBookings.length} rezervări găsite</span>
              </div>
            )}

            {loading ? (
              <p>Se încarcă rezervările...</p>
            ) : filteredBookings.length === 0 ? (
              <p>Nu există rezervări care să corespundă filtrului selectat.</p>
            ) : (
              <>
                <div className="admin-bookings-list">
                  {paginatedBookings.map((booking) => (
                    <div className="admin-booking-item" key={booking._id}>
                      <div className="admin-booking-info">
                        <h3>{booking.titluSpectacol}</h3>
                        <p>
                          <strong>Utilizator:</strong>{" "}
                          {booking.userId?.nume || "Necunoscut"}
                        </p>
                        <p>
                          <strong>Email:</strong>{" "}
                          {booking.userId?.email || "Necunoscut"}
                        </p>
                        <p>
                          <strong>Cod rezervare:</strong>{" "}
                          {booking.codRezervare || "—"}
                        </p>
                        <p>
                          <strong>Status curent:</strong>{" "}
                          <span className={`booking-status status-${booking.status}`}>
                            {booking.status}
                          </span>
                        </p>
                      </div>

                      <div className="admin-booking-meta">
                        <div className="admin-booking-meta-box">
                          <span>Data</span>
                          <strong>{booking.data}</strong>
                        </div>

                        <div className="admin-booking-meta-box">
                          <span>Ora</span>
                          <strong>{booking.ora}</strong>
                        </div>

                        <div className="admin-booking-meta-box">
                          <span>Total</span>
                          <strong>{booking.total} lei</strong>
                        </div>

                        <div className="admin-booking-meta-box">
                          <span>Locuri</span>
                          <strong>{booking.locuri.join(", ")}</strong>
                        </div>
                      </div>

                      <div className="admin-booking-actions">
                        {booking.status !== "confirmed" && (
                          <button
                            type="button"
                            className="primary-btn"
                            disabled={updatingBookingId === booking._id}
                            onClick={() =>
                              handleBookingStatusChange(booking._id, "confirmed")
                            }
                          >
                            Confirmă
                          </button>
                        )}

                        {booking.status !== "cancelled" && (
                          <button
                            type="button"
                            className="secondary-btn"
                            disabled={updatingBookingId === booking._id}
                            onClick={() =>
                              handleBookingStatusChange(booking._id, "cancelled")
                            }
                          >
                            Anulează
                          </button>
                        )}
                      </div>
                    </div>
                  ))}
                </div>

                <div className="admin-pagination">
                  <button
                    type="button"
                    className="secondary-btn"
                    disabled={currentPage === 1}
                    onClick={() => setCurrentPage((prev) => prev - 1)}
                  >
                    Anterior
                  </button>

                  <span className="admin-pagination-page">
                    {currentPage} / {totalPages}
                  </span>

                  <button
                    type="button"
                    className="secondary-btn"
                    disabled={currentPage === totalPages}
                    onClick={() => setCurrentPage((prev) => prev + 1)}
                  >
                    Următor
                  </button>
                </div>
              </>
            )}
          </div>
        </section>
      </main>

      <Footer />
    </div>
  );
}

export default AdminBookingsPage;