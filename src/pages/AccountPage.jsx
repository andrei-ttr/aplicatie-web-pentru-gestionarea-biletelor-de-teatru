import "./AccountPage.css";
import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import Navbar from "../components/Navbar";
import Footer from "../components/Footer";

function AccountPage() {
  const [storedUser, setStoredUser] = useState(null);
  const [userData, setUserData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const userFromStorage = localStorage.getItem("cortinaUser");
    const parsedUser = userFromStorage ? JSON.parse(userFromStorage) : null;

    setStoredUser(parsedUser);

    if (!parsedUser?._id) {
      setLoading(false);
      return;
    }

    async function fetchUser() {
      try {
        const response = await fetch(
          `http://localhost:5000/api/users/${parsedUser._id}`
        );

        if (!response.ok) {
          throw new Error("Datele contului nu au putut fi încărcate.");
        }

        const data = await response.json();
        setUserData(data);
      } catch (err) {
        setError("A apărut o eroare la încărcarea contului.");
      } finally {
        setLoading(false);
      }
    }

    fetchUser();
  }, []);

  if (loading) {
    return (
      <div className="app">
        <Navbar />
        <main className="account-page">
          <section className="account-empty">
            <h1>Se încarcă...</h1>
            <p>Te rugăm să aștepți câteva momente.</p>
          </section>
        </main>
        <Footer />
      </div>
    );
  }

  if (!storedUser) {
    return (
      <div className="app">
        <Navbar />
        <main className="account-page">
          <section className="account-empty">
            <h1>Contul meu</h1>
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

  if (error || !userData) {
    return (
      <div className="app">
        <Navbar />
        <main className="account-page">
          <section className="account-empty">
            <h1>Contul meu</h1>
            <p>{error || "Datele utilizatorului nu au putut fi afișate."}</p>
          </section>
        </main>
        <Footer />
      </div>
    );
  }

  return (
    <div className="app">
      <Navbar />

      <main className="account-page">
        <section className="account-hero">
          <h1>Contul meu</h1>
          <p>
            Aici poți vedea informațiile asociate contului tău și poți accesa
            rapid secțiunile relevante pentru rezervările tale.
          </p>
        </section>

        <section className="account-content">
          <div className="account-card">
            <h2>Informații cont</h2>

            <div className="account-info-grid">
              <div className="account-info-box">
                <span className="account-label">Nume complet</span>
                <strong>{userData.nume}</strong>
              </div>

              <div className="account-info-box">
                <span className="account-label">Email</span>
                <strong>{userData.email}</strong>
              </div>

              <div className="account-info-box">
                <span className="account-label">Rol</span>
                <strong>{userData.rol}</strong>
              </div>

              <div className="account-info-box">
                <span className="account-label">Cont creat la</span>
                <strong>
                  {new Date(userData.createdAt).toLocaleString("ro-RO")}
                </strong>
              </div>
            </div>
          </div>

          <div className="account-card">
            <h2>Acțiuni rapide</h2>

            <div className="account-actions">
              <Link to="/rezervarile-mele" className="primary-btn link-button">
                Vezi rezervările mele
              </Link>

              <Link to="/spectacole" className="secondary-btn link-button">
                Vezi spectacole
              </Link>
            </div>
          </div>
        </section>
      </main>

      <Footer />
    </div>
  );
}

export default AccountPage;