import "./Home.css";
import { useEffect, useState } from "react";
import Navbar from "../components/Navbar";
import Hero from "../components/Hero";
import FeaturedShows from "../components/FeaturedShows";
import Benefits from "../components/Benefits";
import Footer from "../components/Footer";

function Home() {
  const [spectacoleRecomandate, setSpectacoleRecomandate] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    async function fetchShows() {
      try {
        setLoading(true);
        setError("");

        const response = await fetch("http://localhost:5000/api/shows");
        const data = await response.json();

        if (!response.ok) {
          throw new Error("Spectacolele nu au putut fi încărcate.");
        }

        const luni = {
  ianuarie: 0,
  februarie: 1,
  martie: 2,
  aprilie: 3,
  mai: 4,
  iunie: 5,
  iulie: 6,
  august: 7,
  septembrie: 8,
  octombrie: 9,
  noiembrie: 10,
  decembrie: 11,
};

function parseRoDate(dateString) {
  if (!dateString) return new Date(8640000000000000);

  const parts = dateString.trim().split(" ");
  if (parts.length < 3) return new Date(8640000000000000);

  const zi = Number(parts[0]);
  const luna = luni[parts[1]?.toLowerCase()];
  const an = Number(parts[2]);

  if (Number.isNaN(zi) || Number.isNaN(an) || luna === undefined) {
    return new Date(8640000000000000);
  }

  return new Date(an, luna, zi);
}

const spectacoleSortate = [...data].sort((a, b) => {
  const dataA = parseRoDate(a.dateDisponibile?.[0]);
  const dataB = parseRoDate(b.dateDisponibile?.[0]);
  return dataA - dataB;
});

setSpectacoleRecomandate(spectacoleSortate.slice(0, 3));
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

      <main>
        <Hero />

        {loading ? (
          <section className="featured">
            <h2>Spectacole recomandate</h2>
            <p>Se încarcă spectacolele...</p>
          </section>
        ) : error ? (
          <section className="featured">
            <h2>Spectacole recomandate</h2>
            <p>{error}</p>
          </section>
        ) : (
          <FeaturedShows spectacole={spectacoleRecomandate} />
        )}

        <Benefits />
      </main>

      <Footer />
    </div>
  );
}

export default Home;