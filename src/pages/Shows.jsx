import "./Shows.css";
import { useEffect, useState } from "react";
import Navbar from "../components/Navbar";
import Footer from "../components/Footer";
import ShowCard from "../components/ShowCard";

function Shows() {
  const [spectacole, setSpectacole] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    async function fetchShows() {
      try {
        const response = await fetch("http://localhost:5000/api/shows");

        if (!response.ok) {
          throw new Error("Nu s-au putut prelua spectacolele.");
        }

        const data = await response.json();
        setSpectacole(data);
      } catch (err) {
        setError("A apărut o eroare la încărcarea spectacolelor.");
      } finally {
        setLoading(false);
      }
    }

    fetchShows();
  }, []);

  return (
    <div className="app">
      <Navbar />

      <main className="shows-page">
        <section className="shows-hero">
          <h1>Spectacole disponibile</h1>
          <p>
            Alege spectacolul dorit și descoperă detalii despre reprezentații,
            locație și disponibilitate.
          </p>
        </section>

        <section className="shows-list-section">
          {loading && <p>Se încarcă spectacolele...</p>}
          {error && <p>{error}</p>}

          {!loading && !error && (
            <div className="shows-grid">
              {spectacole.map((spectacol) => (
                <ShowCard key={spectacol._id} spectacol={spectacol} />
              ))}
            </div>
          )}
        </section>
      </main>

      <Footer />
    </div>
  );
}

export default Shows;