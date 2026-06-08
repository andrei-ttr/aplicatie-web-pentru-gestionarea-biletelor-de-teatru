import { Link } from "react-router-dom";

function FeaturedShows({ spectacole }) {
  return (
    <section className="featured">
      <h2>Spectacole recomandate</h2>

      <div className="cards">
        {spectacole.map((spectacol) => {
          const showId = spectacol._id || spectacol.id;
          const nextAvailableDate = spectacol.dateDisponibile?.[0] || "Nedisp.";
          return (
            <div className="card" key={showId}>
              <img src={spectacol.imagine} alt={spectacol.titlu} />

              <div className="card-content">
                <h3>{spectacol.titlu}</h3>
                <p>
                  <strong>Data:</strong> {nextAvailableDate}
                </p>
                <p>
                  <strong>Locație:</strong> {spectacol.locatie}
                </p>

                {showId ? (
                  <Link
                    to={`/spectacole/${showId}`} className="primary-btn link-button"
                  >
                    Rezervă acum
                  </Link>
                ) : (
                  <button type="button" className="primary-btn" disabled>
                    Rezervă acum
                  </button>
                )}
              </div>
            </div>
          );
        })}
      </div>
    </section>
  );
}

export default FeaturedShows;