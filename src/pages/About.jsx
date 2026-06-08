import "./About.css";
import Navbar from "../components/Navbar";
import Footer from "../components/Footer";

function About() {
  return (
    <div className="app">
      <Navbar />

      <main className="about-page">
        <section className="about-hero">
          <h1>Despre Cortina</h1>
          <p>
            Cortina este o platformă web destinată rezervării biletelor la
            spectacole de teatru, concepută pentru a oferi utilizatorilor o
            experiență clară, rapidă și intuitivă.
          </p>
        </section>

        <section className="about-content">
          <div className="about-card">
            <h2>Scopul aplicației</h2>
            <p>
              Aplicația are rolul de a facilita procesul de descoperire a
              spectacolelor, selectare a reprezentațiilor și rezervare a
              locurilor, într-un mod accesibil și eficient.
            </p>
          </div>

          <div className="about-card">
  <h2>Cum ajută aplicația utilizatorul</h2>

  <div className="about-feature-grid">
    <div className="about-feature-item">
      <span className="about-feature-number">01</span>
      <p>Vizualizarea spectacolelor disponibile</p>
    </div>

    <div className="about-feature-item">
      <span className="about-feature-number">02</span>
      <p>Consultarea detaliilor pentru fiecare spectacol</p>
    </div>

     <div className="about-feature-item">
     <span className="about-feature-number">03</span>
         <p>Selectarea datei și orei reprezentației</p>
        </div>

            <div className="about-feature-item">
             <span className="about-feature-number">04</span>
             <p>Alegerea locurilor dorite</p>
            </div>

                <div className="about-feature-item">
                <span className="about-feature-number">05</span>
                <p>Parcurgerea unui flux clar de rezervare</p>
                </div>
            </div>
            </div>

          <div className="about-card">
            <h2>Avantaje</h2>
            <div className="about-benefits">
              <div className="about-benefit-box">
                <h3>Rezervare rapidă</h3>
                <p>Pași simpli și direcți pentru alegerea spectacolelor și a locurilor.</p>
              </div>

              <div className="about-benefit-box">
                <h3>Interfață intuitivă</h3>
                <p>Structură clară și navigare ușor de urmărit pentru utilizator.</p>
              </div>

              <div className="about-benefit-box">
                <h3>Acces centralizat</h3>
                <p>Informațiile despre spectacole și rezervări sunt organizate într-un singur loc.</p>
              </div>
            </div>
          </div>
        </section>
      </main>

      <Footer />
    </div>
  );
}

export default About;