import "./AdminSectionPage.css";
import { useEffect, useMemo, useState } from "react";
import Navbar from "../components/Navbar";
import Footer from "../components/Footer";
import AdminNav from "../components/AdminNav";

const initialForm = {
  titlu: "",
  descriere: "",
  gen: "",
  durata: "",
  locatie: "",
  imagine: "",
  dateDisponibile: "",
  oreDisponibile: "",
};

const ITEMS_PER_PAGE = 10;

function AdminShowsPage() {
  const [shows, setShows] = useState([]);
  const [formData, setFormData] = useState(initialForm);
  const [editingId, setEditingId] = useState("");
  const [selectedImageFile, setSelectedImageFile] = useState(null);
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");
  const [showSearch, setShowSearch] = useState("");
  const [currentPage, setCurrentPage] = useState(1);

  useEffect(() => {
    fetchShows();
  }, []);

  const fetchShows = async () => {
    try {
      setLoading(true);
      const response = await fetch("http://localhost:5000/api/shows");

      if (!response.ok) {
        throw new Error("Spectacolele nu au putut fi încărcate.");
      }

      const data = await response.json();
      setShows(data);
    } catch {
      setError("A apărut o eroare la încărcarea spectacolelor.");
    } finally {
      setLoading(false);
    }
  };

  const filteredShows = useMemo(() => {
    const search = showSearch.trim().toLowerCase();

    return shows.filter((show) => {
      return (
        !search ||
        show.titlu?.toLowerCase().includes(search) ||
        show.locatie?.toLowerCase().includes(search) ||
        show.gen?.toLowerCase().includes(search)
      );
    });
  }, [shows, showSearch]);

  const totalPages = Math.max(
    1,
    Math.ceil(filteredShows.length / ITEMS_PER_PAGE)
  );

  const paginatedShows = useMemo(() => {
    const startIndex = (currentPage - 1) * ITEMS_PER_PAGE;
    return filteredShows.slice(startIndex, startIndex + ITEMS_PER_PAGE);
  }, [filteredShows, currentPage]);

  useEffect(() => {
    if (currentPage > totalPages) {
      setCurrentPage(totalPages);
    }
  }, [currentPage, totalPages]);

  useEffect(() => {
    setCurrentPage(1);
  }, [showSearch]);

  const handleChange = (e) => {
    setFormData((prev) => ({
      ...prev,
      [e.target.name]: e.target.value,
    }));
  };

  const handleImageChange = (e) => {
    setSelectedImageFile(e.target.files?.[0] || null);
  };

  const resetForm = () => {
    setFormData(initialForm);
    setEditingId("");
    setSelectedImageFile(null);
    setIsFormOpen(false);
  };

  const handleCreateClick = () => {
    setEditingId("");
    setFormData(initialForm);
    setSelectedImageFile(null);
    setError("");
    setMessage("");
    setIsFormOpen((prev) => !prev);
  };

  const handleEdit = (show) => {
    setEditingId(show._id);
    setFormData({
      titlu: show.titlu || "",
      descriere: show.descriere || "",
      gen: show.gen || "",
      durata: show.durata || "",
      locatie: show.locatie || "",
      imagine: show.imagine || "",
      dateDisponibile: (show.dateDisponibile || []).join(", "),
      oreDisponibile: (show.oreDisponibile || []).join(", "),
    });
    setSelectedImageFile(null);
    setMessage("");
    setError("");
    setIsFormOpen(true);
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const handleDelete = async (id) => {
    const confirmDelete = window.confirm(
      "Sigur vrei să ștergi acest spectacol?"
    );

    if (!confirmDelete) return;

    try {
      setError("");
      setMessage("");

      const response = await fetch(`http://localhost:5000/api/admin/shows/${id}`, {
        method: "DELETE",
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Spectacolul nu a putut fi șters.");
      }

      setShows((prev) => prev.filter((show) => show._id !== id));
      setMessage("Spectacolul a fost șters.");

      if (editingId === id) {
        resetForm();
      }
    } catch (err) {
      setError(err.message || "A apărut o eroare la ștergere.");
    }
  };

  const uploadImageIfNeeded = async () => {
    if (!selectedImageFile) {
      return formData.imagine;
    }

    const uploadData = new FormData();
    uploadData.append("image", selectedImageFile);

    const response = await fetch("http://localhost:5000/api/admin/upload-image", {
      method: "POST",
      body: uploadData,
    });

    const data = await response.json();

    if (!response.ok) {
      throw new Error(data.message || "Imaginea nu a putut fi încărcată.");
    }

    return data.imageUrl;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setMessage("");

    try {
      setSaving(true);

      const imagineFinala = await uploadImageIfNeeded();

      const payload = {
        ...formData,
        imagine: imagineFinala,
        dateDisponibile: formData.dateDisponibile
          .split(",")
          .map((item) => item.trim())
          .filter(Boolean),
        oreDisponibile: formData.oreDisponibile
          .split(",")
          .map((item) => item.trim())
          .filter(Boolean),
      };

      const url = editingId
        ? `http://localhost:5000/api/admin/shows/${editingId}`
        : "http://localhost:5000/api/admin/shows";

      const method = editingId ? "PUT" : "POST";

      const response = await fetch(url, {
        method,
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(payload),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(
          data.message ||
            (editingId
              ? "Spectacolul nu a putut fi actualizat."
              : "Spectacolul nu a putut fi creat.")
        );
      }

      if (editingId) {
        setShows((prev) =>
          prev.map((show) => (show._id === editingId ? data : show))
        );
        setMessage("Spectacolul a fost actualizat.");
      } else {
        setShows((prev) => [...prev, data]);
        setMessage("Spectacolul a fost adăugat.");
      }

      resetForm();
    } catch (err) {
      setError(err.message || "A apărut o eroare la salvare.");
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="app">
      <Navbar />

      <main className="admin-section-page">
        <section className="admin-section-hero">
          <h1>Administrare spectacole</h1>
          <p>Adaugă, editează și șterge spectacole.</p>
          <AdminNav />
        </section>

        <section className="admin-section-content">
          <div className="admin-card">
            <div className="admin-section-header">
              <h2>{editingId ? "Editează spectacol" : "Formular spectacol"}</h2>

              <button
                type="button"
                className="secondary-btn"
                onClick={handleCreateClick}
              >
                {isFormOpen
                  ? editingId
                    ? "Închide editarea"
                    : "Ascunde formularul"
                  : "Adaugă spectacol"}
              </button>
            </div>

            {isFormOpen && (
              <form className="admin-form" onSubmit={handleSubmit}>
                <label>
                  Titlu
                  <input
                    type="text"
                    name="titlu"
                    value={formData.titlu}
                    onChange={handleChange}
                    required
                  />
                </label>

                <label>
                  Gen
                  <input
                    type="text"
                    name="gen"
                    value={formData.gen}
                    onChange={handleChange}
                    required
                  />
                </label>

                <label>
                  Durată
                  <input
                    type="text"
                    name="durata"
                    value={formData.durata}
                    onChange={handleChange}
                    required
                  />
                </label>

                <label>
                  Locație
                  <input
                    type="text"
                    name="locatie"
                    value={formData.locatie}
                    onChange={handleChange}
                    required
                  />
                </label>

                <label className="admin-form-full">
                  Imagine curentă / URL imagine
                  <input
                    type="text"
                    name="imagine"
                    value={formData.imagine}
                    onChange={handleChange}
                    placeholder="http://... sau /uploads/..."
                  />
                </label>

                <label className="admin-form-full">
                  Încarcă imagine nouă
                  <input
                    type="file"
                    accept="image/*"
                    onChange={handleImageChange}
                  />
                </label>

                <label className="admin-form-full">
                  Date disponibile
                  <input
                    type="text"
                    name="dateDisponibile"
                    value={formData.dateDisponibile}
                    onChange={handleChange}
                    placeholder="20 mai 2026, 22 mai 2026"
                    required
                  />
                </label>

                <label className="admin-form-full">
                  Ore disponibile
                  <input
                    type="text"
                    name="oreDisponibile"
                    value={formData.oreDisponibile}
                    onChange={handleChange}
                    placeholder="18:00, 19:30"
                    required
                  />
                </label>

                <label className="admin-form-full">
                  Descriere
                  <textarea
                    name="descriere"
                    value={formData.descriere}
                    onChange={handleChange}
                    rows="5"
                    required
                  />
                </label>

                <div className="admin-form-actions admin-form-full">
                  <button type="submit" className="primary-btn" disabled={saving}>
                    {saving
                      ? "Se salvează..."
                      : editingId
                      ? "Salvează modificările"
                      : "Adaugă spectacol"}
                  </button>

                  <button
                    type="button"
                    className="secondary-btn"
                    onClick={resetForm}
                  >
                    Renunță
                  </button>
                </div>
              </form>
            )}

            {message && <p className="admin-success">{message}</p>}
            {error && <p className="admin-error">{error}</p>}
          </div>

          <div className="admin-card">
            <div className="admin-section-header">
              <h2>Spectacole existente</h2>
              <input
                type="text"
                className="admin-search-input"
                placeholder="Caută titlu / locație / gen"
                value={showSearch}
                onChange={(e) => setShowSearch(e.target.value)}
              />
            </div>

            {!loading && filteredShows.length > 0 && (
              <div className="admin-pagination-summary">
                <span>
                  Pagina {currentPage} din {totalPages}
                </span>
                <span>{filteredShows.length} spectacole găsite</span>
              </div>
            )}

            {loading ? (
              <p>Se încarcă spectacolele...</p>
            ) : filteredShows.length === 0 ? (
              <p>Nu există spectacole care să corespundă căutării.</p>
            ) : (
              <>
                <div className="admin-show-list">
                  {paginatedShows.map((show) => (
                    <div className="admin-show-item" key={show._id}>
                      <div className="admin-show-info">
                        <h3>{show.titlu}</h3>
                        <p>
                          <strong>Locație:</strong> {show.locatie}
                        </p>
                        <p>
                          <strong>Gen:</strong> {show.gen}
                        </p>
                      </div>

                      <div className="admin-show-actions">
                        <button
                          type="button"
                          className="secondary-btn"
                          onClick={() => handleEdit(show)}
                        >
                          Editează
                        </button>

                        <button
                          type="button"
                          className="primary-btn"
                          onClick={() => handleDelete(show._id)}
                        >
                          Șterge
                        </button>
                      </div>
                    </div>
                  ))}
                </div>

                <div className="admin-pagination">
                  <button
                    type="button"
                    className="secondary-btn"
                    disabled={currentPage === 1}
                    onClick={() => setCurrentPage((prev) => prev - 1)}
                  >
                    Anterior
                  </button>

                  <span className="admin-pagination-page">
                    {currentPage} / {totalPages}
                  </span>

                  <button
                    type="button"
                    className="secondary-btn"
                    disabled={currentPage === totalPages}
                    onClick={() => setCurrentPage((prev) => prev + 1)}
                  >
                    Următor
                  </button>
                </div>
              </>
            )}
          </div>
        </section>
      </main>

      <Footer />
    </div>
  );
}

export default AdminShowsPage;