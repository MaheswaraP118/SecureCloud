
import { Link } from "react-router-dom";
import "./Footer.css";

function Footer() {
  const currentYear = new Date().getFullYear();

  return (
    <footer className="sc-footer">
      <div className="sc-footer-container">

        {/* Top section */}
        <div className="sc-footer-main">

          {/* Brand and description */}
          <div className="sc-footer-brand">
            <Link to="/" className="sc-footer-logo">
              <span className="sc-footer-logo-mark">S</span>
              <span className="sc-footer-logo-name">
                Secure<span>Cloud</span>
              </span>
            </Link>

            <p className="sc-footer-description">
              Secure cloud storage with intelligent file deduplication
              and verified ownership. Built with privacy, security,
              and simplicity in mind.
            </p>

            <span className="sc-footer-project-label">
              ACADEMIC PROJECT · 2026
            </span>
          </div>

          {/* Platform links */}
          <div className="sc-footer-column">
            <h3>Platform</h3>
            <ul>
              <li>
                <a href="#home">Home</a>
              </li>
              <li>
                <a href="#objectives">Objectives</a>
              </li>
              <li>
                <a href="#methodology">Methodology</a>
              </li>
            </ul>
          </div>

          {/* Account links */}
          <div className="sc-footer-column">
            <h3>Account</h3>
            <ul>
              <li>
                <Link to="/login">Log in</Link>
              </li>
              <li>
                <Link to="/signup">Create account</Link>
              </li>
            </ul>
          </div>

          {/* Project information */}
          <div className="sc-footer-column">
            <h3>Our Focus</h3>
            <ul>
              <li>Secure storage</li>
              <li>File deduplication</li>
              <li>Ownership verification</li>
            </ul>
          </div>

        </div>

        {/* Bottom section */}
        <div className="sc-footer-bottom">
          <p>
            © {currentYear} SecureCloud. All rights reserved.
          </p>

          <span>Built with security in mind.</span>
        </div>

      </div>
    </footer>
  );
}

export default Footer;
