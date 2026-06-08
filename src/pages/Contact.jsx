import "./Contact.css";
import Navbar from "../components/Navbar";
import Footer from "../components/Footer";

function Contact() {
  return (
    <div className="app">
      <Navbar />

      <main className="contact-page">
        <section className="contact-hero">
          <h1>Contact</h1>
          <p>
            Ai întrebări despre spectacole, rezervări sau funcționalitățile
            platformei? Ne poți contacta folosind informațiile de mai jos.
          </p>
        </section>

        <section className="contact-content">
          <div className="contact-info-card">
  <h2>Informații de contact</h2>
  <p className="contact-info-intro">
    Poți folosi datele de mai jos pentru a lua legătura cu platforma Cortina
    în legătură cu spectacolele, rezervările sau informațiile generale.
  </p>

  <div className="contact-info-grid">
    <div className="contact-info-box">
      <span className="contact-label">Email</span>
      <strong>contact@cortina.ro</strong>
      <p>Pentru întrebări generale și solicitări scrise.</p>
    </div>

    <div className="contact-info-box">
      <span className="contact-label">Telefon</span>
      <strong>+40 721 234 567</strong>
      <p>Pentru asistență rapidă în timpul programului.</p>
    </div>

    <div className="contact-info-box">
      <span className="contact-label">Adresă</span>
      <strong>București, România</strong>
      <p>Sediul administrativ al platformei.</p>
    </div>

    <div className="contact-info-box">
      <span className="contact-label">Program</span>
      <strong>Luni - Vineri, 09:00 - 18:00</strong>
      <p>Solicitările vor fi procesate în intervalul menționat.</p>
    </div>
  </div>
</div>
        </section>
      </main>

      <Footer />
    </div>
  );
}

export default Contact;