import { Link, Outlet, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext.jsx";

function Layout() {
  const { user, isAuthenticated, logout } = useAuth();
  const navigate = useNavigate();

  const onLogout = () => {
    logout();
    navigate("/login");
  };

  return (
    <div className="app-shell">
      <header className="topbar">
        <h1>Hospital Vaccine Search & Booking</h1>
        <nav>
          <Link to="/patient">Patient</Link>
          <Link to="/admin">Admin</Link>
          {!isAuthenticated ? (
            <>
              <Link to="/login">Login</Link>
              <Link to="/register">Register</Link>
            </>
          ) : (
            <button onClick={onLogout}>Logout ({user?.name})</button>
          )}
        </nav>
      </header>
      <main className="page-body">
        <Outlet />
      </main>
    </div>
  );
}

export default Layout;
