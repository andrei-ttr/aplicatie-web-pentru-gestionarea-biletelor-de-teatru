import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import Navbar from "../components/Navbar";
import Footer from "../components/Footer";
import "./Auth.css";

function RegisterPage() {
  const navigate = useNavigate();

  const [formData, setFormData] = useState({
  nume: "",
  prenume: "",
  email: "",
  parola: "",
  confirmaParola: "",
});

  const [error, setError] = useState("");
  const [successMessage, setSuccessMessage] = useState("");
  const [loading, setLoading] = useState(false);

  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);

  const handleChange = (e) => {
    setFormData((prev) => ({
      ...prev,
      [e.target.name]: e.target.value,
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setSuccessMessage("");

    if (!formData.nume || !formData.prenume || !formData.email || !formData.parola || !formData.confirmaParola) {
      setError("Toate câmpurile sunt obligatorii.");
      return;
    }

    const nameRegex = /^[A-Za-zĂÂÎȘȘȚăâîșșț\- ]+$/;

    if (!nameRegex.test(formData.nume)) {
      setError("Numele poate conține doar litere, spații și cratimă.");
      return;
    }

    if (!nameRegex.test(formData.prenume)) {
      setError("Prenumele poate conține doar litere, spații și cratimă.");
      return;
    }

    const passwordRegex = /^(?=.*[A-Z])(?=.*\d).{8,}$/;

    if (!passwordRegex.test(formData.parola)) {
      setError(
        "Parola trebuie să aibă cel puțin 8 caractere, o literă mare și un număr."
      );
      return;
    }

    if (formData.parola !== formData.confirmaParola) {
      setError("Parolele nu coincid.");
      return;
    }

    try {
      setLoading(true);

      const response = await fetch("http://localhost:5000/api/auth/register", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          nume: `${formData.nume} ${formData.prenume}`.trim(),
          email: formData.email,
          parola: formData.parola,
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Contul nu a putut fi creat.");
      }

      setSuccessMessage("Cont creat cu succes. Vei fi redirecționat către autentificare.");

      setTimeout(() => {
        navigate("/autentificare");
      }, 1200);
    } catch (err) {
      setError(err.message || "A apărut o eroare la înregistrare.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="app">
      <Navbar />

      <main className="auth-page">
        <section className="auth-card">
          <h1>Creează cont</h1>
          <p className="auth-subtitle">
            Completează datele de mai jos pentru a crea un cont nou.
          </p>

          <form className="auth-form" onSubmit={handleSubmit}>
            <div className="auth-row">
              <label>
                Nume
                <input
                  type="text"
                  name="nume"
                  value={formData.nume}
                  onChange={handleChange}
                  placeholder="Introdu numele"
                  pattern="^[A-Za-zĂÂÎȘȘȚăâîșșț\- ]+$"
                  onInvalid={(e) =>
                    e.target.setCustomValidity(
                      "Numele poate conține doar litere, spații și cratimă"
                    )
                  }
                  onInput={(e) => e.target.setCustomValidity("")}
                />
              </label>

              <label>
                Prenume
                <input
                  type="text"
                  name="prenume"
                  value={formData.prenume}
                  onChange={handleChange}
                  placeholder="Introdu prenumele"
                  pattern="^[A-Za-zĂÂÎȘȘȚăâîșșț\- ]+$"
                  onInvalid={(e) =>
                    e.target.setCustomValidity(
                      "Prenumele poate conține doar litere, spații și cratimă"
                    )
                  }
                  onInput={(e) => e.target.setCustomValidity("")}
                />
              </label>
            </div>

            <label>
              Email
              <input
                type="email"
                name="email"
                value={formData.email}
                onChange={handleChange}
                placeholder="Introdu adresa de email"
                onInvalid={(e) =>
                  e.target.setCustomValidity("Adresa de email nu este validă")
                }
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
                  pattern="^(?=.*[A-Z])(?=.*\d).{8,}$"
                  onInvalid={(e) =>
                    e.target.setCustomValidity(
                      "Parola trebuie să aibă cel puțin 8 caractere, o literă mare și o cifră"
                    )
                  }
                  onInput={(e) => e.target.setCustomValidity("")}
                />
                <button
                  type="button"
                  className="password-toggle-btn"
                  onClick={() => setShowPassword((prev) => !prev)}
                >
                  {showPassword ? "Ascunde" : "Afișează"}
                </button>
              </div>
              <small className="auth-hint">
                Parola trebuie să aibă minimum 8 caractere, o literă mare și o cifră.
              </small>
            </label>

            <label>
              Confirmă parola
              <div className="password-input-wrapper">
                <input
                  type={showConfirmPassword ? "text" : "password"}
                  name="confirmaParola"
                  value={formData.confirmaParola}
                  onChange={handleChange}
                  placeholder="Confirmă parola"
                  pattern={formData.parola}
                  onInvalid={(e) =>
                    e.target.setCustomValidity("Parolele nu se potrivesc")
                  }
                  onInput={(e) => e.target.setCustomValidity("")}
                />
                <button
                  type="button"
                  className="password-toggle-btn"
                  onClick={() => setShowConfirmPassword((prev) => !prev)}
                >
                  {showConfirmPassword ? "Ascunde" : "Afișează"}
                </button>
              </div>
            </label>

            <button type="submit" className="primary-btn" disabled={loading}>
              {loading ? "Se creează..." : "Creează cont"}
            </button>
          </form>

          {error && <p className="auth-error">{error}</p>}
          {successMessage && <p className="auth-success">{successMessage}</p>}

          <p className="auth-switch">
            Ai deja cont? <Link to="/autentificare">Autentifică-te</Link>
          </p>
        </section>
      </main>

      <Footer />
    </div>
  );
}

export default RegisterPage;