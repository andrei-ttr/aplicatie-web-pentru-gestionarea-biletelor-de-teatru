import { NavLink } from "react-router-dom";
import "./AdminNav.css";

function AdminNav() {
  return (
    <nav className="admin-nav">
      <NavLink
        to="/admin/spectacole"
        className={({ isActive }) =>
          `admin-nav-link ${isActive ? "active" : ""}`
        }
      >
        Spectacole
      </NavLink>

      <NavLink
        to="/admin/rezervari"
        className={({ isActive }) =>
          `admin-nav-link ${isActive ? "active" : ""}`
        }
      >
        Rezervări
      </NavLink>

      <NavLink
        to="/admin/utilizatori"
        className={({ isActive }) =>
          `admin-nav-link ${isActive ? "active" : ""}`
        }
      >
        Utilizatori
      </NavLink>
    </nav>
  );
}

export default AdminNav;