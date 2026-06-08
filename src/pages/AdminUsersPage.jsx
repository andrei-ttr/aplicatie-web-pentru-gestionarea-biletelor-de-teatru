import "./AdminSectionPage.css";
import { useEffect, useMemo, useState } from "react";
import { useSearchParams } from "react-router-dom";
import Navbar from "../components/Navbar";
import Footer from "../components/Footer";
import AdminNav from "../components/AdminNav";

const ITEMS_PER_PAGE = 10;

function AdminUsersPage() {
  const [users, setUsers] = useState([]);
  const [usersLoading, setUsersLoading] = useState(true);
  const [updatingUserId, setUpdatingUserId] = useState("");
  const [currentAdmin, setCurrentAdmin] = useState(null);
  const [userSearch, setUserSearch] = useState("");
  const [currentPage, setCurrentPage] = useState(1);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");
  const [searchParams] = useSearchParams();

  useEffect(() => {
    const storedUser = localStorage.getItem("cortinaUser");
    setCurrentAdmin(storedUser ? JSON.parse(storedUser) : null);
    fetchUsers();
  }, []);

  useEffect(() => {
    const searchFromUrl = searchParams.get("search") || "";
    setUserSearch(searchFromUrl);
    setCurrentPage(1);
  }, [searchParams]);

  const fetchUsers = async () => {
    try {
      setUsersLoading(true);
      const response = await fetch("http://localhost:5000/api/admin/users");

      if (!response.ok) {
        throw new Error("Utilizatorii nu au putut fi încărcați.");
      }

      const data = await response.json();
      setUsers(data);
    } catch {
      setError("A apărut o eroare la încărcarea utilizatorilor.");
    } finally {
      setUsersLoading(false);
    }
  };

  const filteredUsers = useMemo(() => {
    const search = userSearch.trim().toLowerCase();

    return users.filter((user) => {
      const name = user.nume?.toLowerCase() || "";
      const email = user.email?.toLowerCase() || "";
      const role = user.rol?.toLowerCase() || "";

      return (
        !search ||
        name.includes(search) ||
        email.includes(search) ||
        role.includes(search)
      );
    });
  }, [users, userSearch]);

  const totalPages = Math.max(
    1,
    Math.ceil(filteredUsers.length / ITEMS_PER_PAGE)
  );

  const paginatedUsers = useMemo(() => {
    const startIndex = (currentPage - 1) * ITEMS_PER_PAGE;
    return filteredUsers.slice(startIndex, startIndex + ITEMS_PER_PAGE);
  }, [filteredUsers, currentPage]);

  useEffect(() => {
    if (currentPage > totalPages) {
      setCurrentPage(totalPages);
    }
  }, [currentPage, totalPages]);

  useEffect(() => {
    setCurrentPage(1);
  }, [userSearch]);

  const handleUserRoleChange = async (userId, rol) => {
    if (!currentAdmin?._id) {
      setError("Nu a fost identificat administratorul curent.");
      return;
    }

    const confirmMessage =
      rol === "admin"
        ? "Sigur vrei să promovezi acest utilizator la rolul de administrator?"
        : "Sigur vrei să revii cu acest administrator la rolul de utilizator?";

    const confirmed = window.confirm(confirmMessage);

    if (!confirmed) return;

    try {
      setUpdatingUserId(userId);
      setError("");
      setMessage("");

      const response = await fetch(
        `http://localhost:5000/api/admin/users/${userId}/role`,
        {
          method: "PATCH",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            rol,
            actingUserId: currentAdmin._id,
          }),
        }
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Rolul nu a putut fi actualizat.");
      }

      setUsers((prev) =>
        prev.map((user) => (user._id === userId ? data : user))
      );
      setMessage("Rolul utilizatorului a fost actualizat.");
    } catch (err) {
      setError(err.message || "A apărut o eroare la actualizarea rolului.");
    } finally {
      setUpdatingUserId("");
    }
  };

  return (
    <div className="app">
      <Navbar />

      <main className="admin-section-page">
        <section className="admin-section-hero">
          <h1>Administrare utilizatori</h1>
          <p>Gestionează utilizatorii și rolurile acestora.</p>
          <AdminNav />
        </section>

        <section className="admin-section-content">
          <div className="admin-card">
            <div className="admin-section-header">
              <h2>Utilizatori</h2>
              <input
                type="text"
                className="admin-search-input"
                placeholder="Caută nume / email / rol"
                value={userSearch}
                onChange={(e) => setUserSearch(e.target.value)}
              />
            </div>

            {message && <p className="admin-success">{message}</p>}
            {error && <p className="admin-error">{error}</p>}

            {!usersLoading && filteredUsers.length > 0 && (
              <div className="admin-pagination-summary">
                <span>
                  Pagina {currentPage} din {totalPages}
                </span>
                <span>{filteredUsers.length} utilizatori găsiți</span>
              </div>
            )}

            {usersLoading ? (
              <p>Se încarcă utilizatorii...</p>
            ) : filteredUsers.length === 0 ? (
              <p>Nu există utilizatori care să corespundă căutării.</p>
            ) : (
              <>
                <div className="admin-users-list">
                  {paginatedUsers.map((user) => (
                    <div className="admin-user-item" key={user._id}>
                      <div className="admin-user-info">
                        <h3>{user.nume}</h3>
                        <p>
                          <strong>Email:</strong> {user.email}
                        </p>
                        <p>
                          <strong>Rol curent:</strong>{" "}
                          <span
                            className={`booking-status status-${
                              user.rol === "admin" ? "confirmed" : "pending"
                            }`}
                          >
                            {user.rol}
                          </span>
                        </p>
                        <p>
                          <strong>Creat la:</strong>{" "}
                          {new Date(user.createdAt).toLocaleString("ro-RO")}
                        </p>
                      </div>

                      <div className="admin-user-actions">
                        {user.rol !== "admin" && (
                          <button
                            type="button"
                            className="primary-btn"
                            disabled={updatingUserId === user._id}
                            onClick={() => handleUserRoleChange(user._id, "admin")}
                          >
                            Transofrmă în admin
                          </button>
                        )}

                        {user.rol !== "user" && (
                          <button
                            type="button"
                            className="secondary-btn"
                            disabled={
                              updatingUserId === user._id ||
                              currentAdmin?._id === user._id
                            }
                            onClick={() => handleUserRoleChange(user._id, "user")}
                            title={
                              currentAdmin?._id === user._id
                                ? "Nu îți poți elimina singur rolul de administrator."
                                : ""
                            }
                          >
                            Transformă în user
                          </button>
                        )}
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

export default AdminUsersPage;