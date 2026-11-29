
import { Navigate, Route, Routes } from "react-router-dom";
import "./App.css";

import Login from "./pages/Login";
import Signup from "./pages/Signup";
import ForgotPassword from "./pages/ForgotPassword";
import ResetPassword from "./pages/ResetPassword";
import Dashboard from "./pages/Dashboard";
import { ProtectedRoute } from "./components/ProtectedRoute";
import Navbar from "./components/Navbar";
import Footer from "./components/Footer";

import heroBackground from "./assets/securecloud-hero.png";

/* --------------------------------------------------
   FEATURE ICONS
-------------------------------------------------- */

type FeatureIconName = "shield" | "layers" | "fingerprint" | "bolt";

function FeatureIcon({ name }: { name: FeatureIconName }) {
  const commonProps = {
    fill: "none",
    stroke: "currentColor",
    strokeWidth: 2,
    strokeLinecap: "round" as const,
    strokeLinejoin: "round" as const,
  };

  return (
    <svg
      viewBox="0 0 48 48"
      className="feature-icon"
      xmlns="http://www.w3.org/2000/svg"
      aria-hidden="true"
      {...commonProps}
    >
      {name === "shield" && (
        <>
          <path d="M24 4 40 10V22C40 32 33 40 24 44 15 40 8 32 8 22V10L24 4Z" />
          <path d="m17 24 5 5 10-11" />
        </>
      )}

      {name === "layers" && (
        <>
          <path d="m24 5 19 11-19 11L5 16 24 5Z" />
          <path d="m5 25 19 11 19-11" />
          <path d="m5 34 19 11 19-11" />
        </>
      )}

      {name === "fingerprint" && (
        <>
          <path d="M24 5a17 17 0 0 0-17 17" />
          <path d="M41 22a17 17 0 0 0-34 0" />
          <path d="M13 23c0-6 5-11 11-11s11 5 11 11" />
          <path d="M18 24c0-3 3-6 6-6s6 3 6 6c0 9-2 14-5 19" />
          <path d="M24 25c0 8-1 12-3 16" />
          <path d="M35 27c0 5-1 9-3 13" />
          <path d="M8 28c0 4 1 7 2 10" />
        </>
      )}

      {name === "bolt" && (
        <path d="M27 3 8 27h14l-2 18 20-27H25l2-15Z" />
      )}
    </svg>
  );
}

/* --------------------------------------------------
   HERO FEATURE DATA
-------------------------------------------------- */

const heroFeatures: {
  icon: FeatureIconName;
  title: string;
  secondLine: string;
}[] = [
  {
    icon: "shield",
    title: "End-to-End",
    secondLine: "Security",
  },
  {
    icon: "layers",
    title: "Smart",
    secondLine: "Deduplication",
  },
  {
    icon: "fingerprint",
    title: "Ownership",
    secondLine: "Verification",
  },
  {
    icon: "bolt",
    title: "Fast &",
    secondLine: "Reliable",
  },
];

/* --------------------------------------------------
   HERO SECTION
-------------------------------------------------- */

function Hero() {
  return (
    <section
      className="hero"
      id="home"
      style={{ backgroundImage: `url(${heroBackground})` }}
    >
      <div className="hero-content">
        <div className="hero-eyebrow">
          <span>SECURE STORAGE</span>
          <span className="eyebrow-dot">•</span>
          <span>SMART DEDUPLICATION</span>
          <span className="eyebrow-line" />
        </div>

        <h1 className="hero-title">
          Your Files.
          <br />
          Your Ownership.
          <br />
          <span>Our Priority.</span>
        </h1>

        <p className="hero-description">
          A secure, efficient, and deduplicated cloud storage
          system that gives you control, privacy, and verified
          ownership of your data.
        </p>

        <div className="hero-actions">
          <a href="#system" className="hero-primary-button">
            Explore the System
            <span aria-hidden="true">→</span>
          </a>
        </div>

        <div className="hero-features">
          {heroFeatures.map((feature) => (
            <div className="hero-feature" key={feature.title}>
              <FeatureIcon name={feature.icon} />

              <span className="feature-label">
                {feature.title}
                <br />
                {feature.secondLine}
              </span>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

/* --------------------------------------------------
   OBJECTIVES SECTION
-------------------------------------------------- */

const objectives = [
  {
    number: "01",
    title: "Secure Authentication",
    description:
      "Authenticate users and protect private file operations through controlled access.",
  },
  {
    number: "02",
    title: "Intelligent Deduplication",
    description:
      "Identify identical file content using SHA-256 fingerprints to reduce redundant storage.",
  },
  {
    number: "03",
    title: "Proof of Ownership",
    description:
      "Validate file possession before granting access to existing content.",
  },
  {
    number: "04",
    title: "Risk-Aware Security",
    description:
      "Record suspicious activity and apply appropriate controls to repeated failed verification attempts.",
  },
];

function Objectives() {
  return (
    <section className="objectives-section" id="objectives">
      <div className="section-container">
        <div className="section-heading">
          <div className="section-heading-main">
            <span className="section-eyebrow">
              WHAT WE ARE BUILDING
            </span>

            <h2>Security at Every Layer.</h2>
          </div>

          <p className="section-description">
            Every feature serves a purpose: protecting users,
            managing file access, and making storage more efficient.
          </p>
        </div>

        <div className="objective-grid">
          {objectives.map((objective) => (
            <article className="objective-card" key={objective.number}>
              <div className="objective-card-top">
                <span className="objective-number">
                  {objective.number}
                </span>

                <span className="objective-arrow" aria-hidden="true">
                  ↗
                </span>
              </div>

              <h3>{objective.title}</h3>

              <p>{objective.description}</p>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}

/* --------------------------------------------------
   METHODOLOGY SECTION
-------------------------------------------------- */

const methodologySteps = [
  {
    number: "01",
    icon: "◇",
    title: "Authenticate",
    description: "Identify the user",
  },
  {
    number: "02",
    icon: "⌑",
    title: "Authorize",
    description: "Check access rights",
  },
  {
    number: "03",
    icon: "✓",
    title: "Verify",
    description: "Validate ownership",
  },
  {
    number: "04",
    icon: "→",
    title: "Grant Access",
    description: "Allow permitted access",
  },
];

function Methodology() {
  return (
    <section className="methodology-section" id="methodology">
      <div className="section-container">
        <div className="methodology-heading" id="system">
          <div>
            <span className="section-eyebrow">
              SYSTEM PROCESS
            </span>

            <h2>
              A Fingerprint Is Not
              <br />
              <span>A Permission.</span>
            </h2>
          </div>

          <p className="methodology-description">
            SecureCloud separates duplicate-content identification
            from authorization and ownership verification. Finding
            matching content alone never grants a user access to
            another user's file.
          </p>
        </div>

        <div className="methodology-panel">
          <div className="methodology-panel-header">
            <span>HOW SECURECLOUD WORKS</span>
            <span>FOUR-STEP SECURITY PROCESS</span>
          </div>

          <div className="methodology-steps">
            {methodologySteps.map((step, index) => (
              <div
                className={`methodology-step ${
                  index === methodologySteps.length - 1
                    ? "methodology-step-final"
                    : ""
                }`}
                key={step.number}
              >
                <span className="methodology-number">
                  {step.number}
                </span>

                <span className="methodology-icon" aria-hidden="true">
                  {step.icon}
                </span>

                <h3>{step.title}</h3>

                <p>{step.description}</p>
              </div>
            ))}
          </div>
        </div>

        <div className="methodology-note">
          <span className="methodology-note-icon" aria-hidden="true">
            ✳
          </span>

          <p>
            Matching files never means automatic access.
            <strong> Ownership must always be verified.</strong>
          </p>
        </div>
      </div>
    </section>
  );
}
/* --------------------------------------------------
   LANDING PAGE
-------------------------------------------------- */

function LandingPage() {
  return (
    <main className="site-shell">
      <Navbar />

      <Hero />

      <Objectives />

      <Methodology />

      <Footer />
    </main>
  );
}

/* --------------------------------------------------
   APPLICATION ROUTES
-------------------------------------------------- */

function App() {
  return (
    <Routes>
      <Route path="/" element={<LandingPage />} />

      <Route path="/login" element={<Login />} />

      <Route path="/signup" element={<Signup />} />

      <Route
        path="/forgot-password"
        element={<ForgotPassword />}
      />

      <Route
        path="/reset-password"
        element={<ResetPassword />}
      />

      <Route
        path="/dashboard"
        element={
          <ProtectedRoute>
            <Dashboard />
          </ProtectedRoute>
        }
      />

      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}

export default App;
