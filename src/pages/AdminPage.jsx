import "./AdminPage.css";
import { Link } from "react-router-dom";
import { useEffect, useState } from "react";
import Navbar from "../components/Navbar";
import Footer from "../components/Footer";
import AdminNav from "../components/AdminNav";

function AdminPage() {
  const [stats, setStats] = useState({
    shows: 0,
    bookings: 0,
    confirmedBookings: 0,
    cancelledBookings: 0,
    users: 0,
    admins: 0,
  });

  const [recentBookings, setRecentBookings] = useState([]);
  const [recentUsers, setRecentUsers] = useState([]);
  const [recentShows, setRecentShows] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    async function fetchStats() {
      try {
        setLoading(true);
        setError("");

        const [showsResponse, bookingsResponse, usersResponse] =
          await Promise.all([
            fetch("http://localhost:5000/api/shows"),
            fetch("http://localhost:5000/api/bookings"),
            fetch("http://localhost:5000/api/admin/users"),
          ]);

        if (!showsResponse.ok || !bookingsResponse.ok || !usersResponse.ok) {
          throw new Error("Datele dashboard-ului nu au putut fi încărcate.");
        }

        const [showsData, bookingsData, usersData] = await Promise.all([
          showsResponse.json(),
          bookingsResponse.json(),
          usersResponse.json(),
        ]);

        setStats({
          shows: showsData.length,
          bookings: bookingsData.length,
          confirmedBookings: bookingsData.filter(
            (booking) => booking.status === "confirmed"
          ).length,
          cancelledBookings: bookingsData.filter(
            (booking) => booking.status === "cancelled"
          ).length,
          users: usersData.length,
          admins: usersData.filter((user) => user.rol === "admin").length,
        });

        setRecentBookings(bookingsData.slice(0, 5));
        setRecentUsers(usersData.slice(0, 5));
        setRecentShows(showsData.slice(0, 5));
      } catch (err) {
        setError("A apărut o eroare la încărcarea dashboard-ului.");
      } finally {
        setLoading(false);
      }
    }

    fetchStats();
  }, []);

  return (
    <div className="app">
      <Navbar />

      <main className="admin-page">
        <section className="admin-hero">
          <h1>Panou de administrare</h1>
          <p>Zonă de control pentru spectacole, rezervări și utilizatori.</p>

          <AdminNav />
        </section>

        <section className="admin-content">
          {loading ? (
            <div className="admin-dashboard-state">
              <p>Se încarcă dashboard-ul...</p>
            </div>
          ) : error ? (
            <div className="admin-dashboard-state">
              <p className="admin-error">{error}</p>
            </div>
          ) : (
            <>
              <div className="admin-dashboard-layout">
                <article className="admin-dashboard-panel">
                  <div className="admin-panel-header">
                    <h2>Conținut și acces</h2>
                    <p>Imagine de ansamblu asupra spectacolelor și conturilor.</p>
                  </div>

                  <div className="admin-metric-grid">
                    <Link to="/admin/spectacole" className="admin-metric-card">
                      <span className="admin-metric-label">Spectacole</span>
                      <strong className="admin-metric-value">{stats.shows}</strong>
                    </Link>

                    <Link to="/admin/utilizatori" className="admin-metric-card">
                      <span className="admin-metric-label">Utilizatori</span>
                      <strong className="admin-metric-value">{stats.users}</strong>
                    </Link>

                    <Link to="/admin/utilizatori" className="admin-metric-card">
                      <span className="admin-metric-label">Administratori</span>
                      <strong className="admin-metric-value">{stats.admins}</strong>
                    </Link>
                  </div>
                </article>

                <article className="admin-dashboard-panel">
                  <div className="admin-panel-header">
                    <h2>Rezervări</h2>
                    <p>Distribuția curentă a rezervărilor din aplicație.</p>
                  </div>

                  <div className="admin-metric-grid">
                    <Link to="/admin/rezervari" className="admin-metric-card">
                      <span className="admin-metric-label">Rezervări totale</span>
                      <strong className="admin-metric-value">{stats.bookings}</strong>
                    </Link>

                    <Link to="/admin/rezervari" className="admin-metric-card">
                      <span className="admin-metric-label">Confirmate</span>
                      <strong className="admin-metric-value">
                        {stats.confirmedBookings}
                      </strong>
                    </Link>

                    <Link to="/admin/rezervari" className="admin-metric-card">
                      <span className="admin-metric-label">Anulate</span>
                      <strong className="admin-metric-value">
                        {stats.cancelledBookings}
                      </strong>
                    </Link>
                  </div>
                </article>
              </div>

              <div className="admin-dashboard-layout">
                <article className="admin-dashboard-panel admin-recent-panel">
                  <div className="admin-panel-header admin-panel-header-row">
                    <div>
                      <h2>Rezervări recente</h2>
                      <p>Cele mai noi rezervări salvate în aplicație.</p>
                    </div>

                    <Link to="/admin/rezervari" className="secondary-btn link-button">
                      Vezi toate rezervările
                    </Link>
                  </div>

                  {recentBookings.length === 0 ? (
                    <p>Nu există rezervări recente.</p>
                  ) : (
                    <div className="admin-recent-list">
                      {recentBookings.map((booking) => {
                        const searchValue =
                          booking.userId?.email || booking.titluSpectacol || "";

                        return (
                          <Link
                            key={booking._id}
                            to={`/admin/rezervari?search=${encodeURIComponent(
                              searchValue
                            )}`}
                            className="admin-recent-item"
                          >
                            <div className="admin-recent-main">
                              <h3>{booking.titluSpectacol}</h3>
                              <p>
                                {booking.userId?.nume || "Necunoscut"} •{" "}
                                {booking.userId?.email || "Fără email"}
                              </p>
                            </div>

                            <div className="admin-recent-meta">
                              <span>{booking.data}</span>
                              <span>{booking.ora}</span>
                              <span className={`booking-status status-${booking.status}`}>
                                {booking.status}
                              </span>
                            </div>
                          </Link>
                        );
                      })}
                    </div>
                  )}
                </article>

                <article className="admin-dashboard-panel admin-recent-panel">
                  <div className="admin-panel-header admin-panel-header-row">
                    <div>
                      <h2>Utilizatori recenți</h2>
                      <p>Cele mai noi conturi create în aplicație.</p>
                    </div>

                    <Link to="/admin/utilizatori" className="secondary-btn link-button">
                      Vezi toți utilizatorii
                    </Link>
                  </div>

                  {recentUsers.length === 0 ? (
                    <p>Nu există utilizatori recenți.</p>
                  ) : (
                    <div className="admin-recent-list">
                      {recentUsers.map((user) => (
                        <Link
                          key={user._id}
                          to={`/admin/utilizatori?search=${encodeURIComponent(
                            user.email || user.nume || ""
                          )}`}
                          className="admin-recent-item"
                        >
                          <div className="admin-recent-main">
                            <h3>{user.nume}</h3>
                            <p>{user.email}</p>
                          </div>

                          <div className="admin-recent-meta">
                            <span>{new Date(user.createdAt).toLocaleDateString("ro-RO")}</span>
                            <span
                              className={`booking-status status-${
                                user.rol === "admin" ? "confirmed" : "pending"
                              }`}
                            >
                              {user.rol}
                            </span>
                          </div>
                        </Link>
                      ))}
                    </div>
                  )}
                </article>
              </div>

              <article className="admin-dashboard-panel admin-recent-panel">
                <div className="admin-panel-header admin-panel-header-row">
                  <div>
                    <h2>Spectacole recente</h2>
                    <p>Cele mai recente spectacole disponibile în aplicație.</p>
                  </div>

                  <Link to="/admin/spectacole" className="secondary-btn link-button">
                    Vezi toate spectacolele
                  </Link>
                </div>

                {recentShows.length === 0 ? (
                  <p>Nu există spectacole recente.</p>
                ) : (
                  <div className="admin-recent-list">
                    {recentShows.map((show) => (
                      <Link
                        key={show._id} to={`/admin/spectacole`} className="admin-recent-item"
                      >
                        <div className="admin-recent-main">
                          <h3>{show.titlu}</h3>
                          <p>
                            {show.locatie} • {show.gen}
                          </p>
                        </div>

                        <div className="admin-recent-meta">
                          <span>{show.durata}</span>
                        </div>
                      </Link>
                    ))}
                  </div>
                )}
              </article>
            </>
          )}
        </section>
      </main>

      <Footer />
    </div>
  );
}

export default AdminPage;