import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import Navbar from "../components/Navbar";
import Footer from "../components/Footer";
import "./Auth.css";

function LoginPage() {
  const navigate = useNavigate();

  const [formData, setFormData] = useState({
    email: "",
    parola: "",
  });

  const [showPassword, setShowPassword] = useState(false);

  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const handleChange = (e) => {
    setFormData((prev) => ({
      ...prev,
      [e.target.name]: e.target.value,
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");

    if (!formData.email || !formData.parola) {
      setError("Emailul și parola sunt obligatorii.");
      return;
    }

    try {
      setLoading(true);

      const response = await fetch("http://localhost:5000/api/auth/login", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          email: formData.email,
          parola: formData.parola,
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Autentificarea a eșuat.");
      }

      localStorage.setItem("cortinaUser", JSON.stringify(data.user));

      navigate("/");
    } catch (err) {
      setError(err.message || "A apărut o eroare la autentificare.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="app">
      <Navbar />

      <main className="auth-page">
        <section className="auth-card">
          <h1>Autentificare</h1>
          <p className="auth-subtitle">
            Conectează-te pentru a continua experiența în platformă.
          </p>

          <form className="auth-form" onSubmit={handleSubmit}>
            <label>
              Email
              <input
                type="email"
                name="email"
                value={formData.email}
                onChange={handleChange}
                placeholder="Introdu adresa de email"
                onInvalid={(e) =>
                e.target.setCustomValidity("Adresa de email nu este validă")  }
                onInput={(e) => e.target.setCustomValidity("")}
                />
            </label>

            <label>
              Parolă
              <div className="password-input-wrapper">
                <input
                  type={showPassword ? "text" : "password"}
                  name="parola"
                  value={formData.parola}
                  onChange={handleChange}
                  placeholder="Introdu parola"
                  required
                />

                <button
                  type="button"
                  className="password-toggle-btn"
                  onClick={() => setShowPassword((prev) => !prev)}
                >
                  {showPassword ? "Ascunde" : "Afișează"}
                </button>
              </div>
            </label>

            <button type="submit" className="primary-btn" disabled={loading}>
              {loading ? "Se autentifică..." : "Autentificare"}
            </button>
          </form>

          {error && <p className="auth-error">{error}</p>}

          <p className="auth-switch">
            Nu ai cont? <Link to="/inregistrare">Creează unul</Link>
          </p>
        </section>
      </main>

      <Footer />
    </div>
  );
}

export default LoginPage;