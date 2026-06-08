import { Navigate } from "react-router-dom";

function AdminRoute({ children }) {
  try {
    const storedUser = localStorage.getItem("cortinaUser");
    const user = storedUser ? JSON.parse(storedUser) : null;

    if (!user) {
      return <Navigate to="/autentificare" replace />;
    }

    if (user.rol !== "admin") {
      return <Navigate to="/" replace />;
    }

    return children;
  } catch {
    localStorage.removeItem("cortinaUser");
    return <Navigate to="/autentificare" replace />;
  }
}

export default AdminRoute;