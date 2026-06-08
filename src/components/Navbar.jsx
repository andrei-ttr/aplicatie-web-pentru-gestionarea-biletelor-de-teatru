import { Link, useNavigate } from "react-router-dom";
import { useEffect, useRef, useState } from "react";

function Navbar() {
  const [isScrolled, setIsScrolled] = useState(false);
  const [user, setUser] = useState(null);
  const [isDropdownOpen, setIsDropdownOpen] = useState(false);
  const navigate = useNavigate();
  const dropdownRef = useRef(null);

  useEffect(() => {
    const handleScroll = () => {
      const currentScrollY = window.scrollY;

      setIsScrolled((prev) => {
        if (!prev && currentScrollY > 40) return true;
        if (prev && currentScrollY < 30) return false;
        return prev;
      });
    };

    window.addEventListener("scroll", handleScroll);

    return () => {
      window.removeEventListener("scroll", handleScroll);
    };
  }, []);

  useEffect(() => {
    const loadUser = () => {
      const storedUser = localStorage.getItem("cortinaUser");
      setUser(storedUser ? JSON.parse(storedUser) : null);
    };

    loadUser();

    window.addEventListener("authChanged", loadUser);

    return () => {
      window.removeEventListener("authChanged", loadUser);
    };
  }, []);

  useEffect(() => {
    const handleClickOutside = (event) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target)) {
        setIsDropdownOpen(false);
      }
    };

    document.addEventListener("mousedown", handleClickOutside);

    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
    };
  }, []);

  const handleLogout = () => {
    localStorage.removeItem("cortinaUser");
    window.dispatchEvent(new Event("authChanged"));
    setIsDropdownOpen(false);
    navigate("/");
  };

  return (
    <header className="navbar">
      <div className={`navbar-inner ${isScrolled ? "navbar-inner-scrolled" : ""}`}>
        <div className="logo">Cortina</div>

        <nav>
          <Link to="/">Acasă</Link>
          <Link to="/spectacole">Spectacole</Link>
          <Link to="/despre">Despre</Link>
          <Link to="/contact">Contact</Link>

          {user ? (
            <div className="navbar-account" ref={dropdownRef}>
              <button
                type="button" className="navbar-account-trigger" onClick={() => setIsDropdownOpen((prev) => !prev)}
              >
                {user.nume}
              </button>

              {isDropdownOpen && (
                <div className="navbar-dropdown">
                  <Link
                    to="/contul-meu" className="navbar-dropdown-item" onClick={() => setIsDropdownOpen(false)}
                  >
                    Contul meu
                  </Link>

                  <Link
                    to="/rezervarile-mele" className="navbar-dropdown-item" onClick={() => setIsDropdownOpen(false)}
                  >
                    Rezervările mele
                  </Link>

                  {user?.rol === "admin" && (
                    <Link
                      to="/admin" className="navbar-dropdown-item" onClick={() => setIsDropdownOpen(false)}
                    >
                      Admin
                    </Link>
                  )}

                  <button
                    type="button" className="navbar-dropdown-item" onClick={handleLogout}
                  >
                    Deconectare
                  </button>
                </div>
              )}
            </div>
          ) : (
            <Link to="/autentificare" className="login-btn link-button">
              Autentificare
            </Link>
          )}
        </nav>
      </div>
    </header>
  );
}

export default Navbar;