
import { Link } from "react-router-dom";
import "./Navbar.css";

function Navbar() {
  return (
    <header className="sc-navbar">
      <div className="sc-navbar-inner">

        {/* Brand */}
        <a href="#home" className="sc-brand" aria-label="SecureCloud home">
          <span className="sc-brand-mark" aria-hidden="true" />
          <span className="sc-brand-name">
            Secure<span>Cloud</span>
          </span>
        </a>

        {/* Navigation */}
        <nav className="sc-nav-links" aria-label="Main navigation">
          <a href="#home" className="sc-nav-link active">
            Home
          </a>

          <a href="#objectives" className="sc-nav-link">
            Objectives
          </a>

          <a href="#methodology" className="sc-nav-link">
            Methodology
          </a>

          <a href="#system" className="sc-nav-link">
            System
          </a>
        </nav>

        {/* Actions */}
        <div className="sc-nav-actions">
          <Link to="/login" className="sc-nav-login">
            Log in
          </Link>

          <Link to="/signup" className="sc-nav-start">
            Get Started
            <span aria-hidden="true">→</span>
          </Link>
        </div>

      </div>
    </header>
  );
}

export default Navbar;
