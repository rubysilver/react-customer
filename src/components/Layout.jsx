import PropTypes from "prop-types";
import { useContext } from "react";
import { Link, useNavigate } from "react-router-dom";
import { AuthContext } from "../context/authContext";

export function Layout({ children }) {
  const navigate = useNavigate();
  const { isAuthenticated, logout } = useContext(AuthContext);

  const handleLogout = () => {
    logout();
    navigate("/");
  };

  return (
    <div className="app-shell">
      <nav className="app-nav">
        <div className="container-fluid">
          <Link className="app-brand" to="/">
            Customer DB
          </Link>
          <div className="app-nav-links">
            <Link className="app-nav-link" to="/">
              Customers
            </Link>
            {isAuthenticated ? (
              <>
                <Link className="app-nav-link" to="/customers/new">
                  Add Customer
                </Link>
                <button type="button" className="app-btn-outline" onClick={handleLogout}>
                  Logout
                </button>
              </>
            ) : (
              <>
                <Link className="app-nav-link" to="/login">
                  Login
                </Link>
                <Link className="app-nav-link" to="/register">
                  Register
                </Link>
              </>
            )}
          </div>
        </div>
      </nav>
      <main className="app-main container">{children}</main>
    </div>
  );
}

Layout.propTypes = {
  children: PropTypes.node.isRequired,
};
