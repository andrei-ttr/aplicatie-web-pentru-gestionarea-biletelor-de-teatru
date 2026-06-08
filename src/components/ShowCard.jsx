import { Link } from "react-router-dom";

function ShowCard({ spectacol }) {
  return (
    <div className="show-card">
      <img src={spectacol.imagine} alt={spectacol.titlu} />

      <div className="show-card-content">
        <h3>{spectacol.titlu}</h3>
        <p>
          <strong>Locație:</strong> {spectacol.locatie}
        </p>
        <p>
          <strong>Gen:</strong> {spectacol.gen}
        </p>
        <p className="show-description">{spectacol.descriere}</p>

        <Link
          to={`/spectacole/${spectacol._id}`} className="primary-btn link-button"
        >
          Vezi detalii
        </Link>
      </div>
    </div>
  );
}

export default ShowCard;