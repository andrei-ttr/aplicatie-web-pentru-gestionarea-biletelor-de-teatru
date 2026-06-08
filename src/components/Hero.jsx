import { Link } from "react-router-dom";

function Hero() {
  return (
    <section className="hero">
      <div className="hero-text">
        <h1>Toate teatrele din București, aici, pentru tine.</h1>
        <p>
          Descoperă spectacolele disponibile, alege data dorită și rezervă
          locurile preferate direct online.
        </p>

        <div className="hero-buttons">
          <Link to="/spectacole" className="primary-btn link-button">
            Vezi spectacole
          </Link>
        </div>
      </div>
    </section>
  );
}

export default Hero;