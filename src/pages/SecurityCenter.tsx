
import './SecurityCenter.css';

const protectionFeatures = [
  {
    number: '01',
    icon: '◈',
    title: 'User Authentication',
    description:
      'Supabase Auth manages user registration, login and authenticated sessions.',
    status: 'Active',
    active: true,
  },
  {
    number: '02',
    icon: '▤',
    title: 'Protected File Access',
    description:
      'Backend authentication and ownership checks protect file operations.',
    status: 'Configured',
    active: true,
  },
  {
    number: '03',
    icon: '◇',
    title: 'SHA-256 Fingerprinting',
    description:
      'Files are fingerprinted to identify identical content and support deduplication.',
    status: 'Implemented',
    active: true,
  },
  {
    number: '04',
    icon: '⬡',
    title: 'Secure Cloud Storage',
    description:
      'Supabase Storage holds physical file objects while PostgreSQL stores file metadata.',
    status: 'Configured',
    active: true,
  },
  {
    number: '05',
    icon: '⌑',
    title: 'Proof of Ownership',
    description:
      'Challenge-response verification will establish possession of file content.',
    status: 'Pending',
    active: false,
  },
  {
    number: '06',
    icon: '⌁',
    title: 'Security Audit Logging',
    description:
      'Persistent audit records will track authentication and file-related security events.',
    status: 'Pending',
    active: false,
  },
];

export default function SecurityCenter() {
  const activeCount = protectionFeatures.filter(
    (feature) => feature.active
  ).length;

  const pendingCount = protectionFeatures.length - activeCount;

  return (
    <main className="security-center-page">

      {/* HEADER */}

      <header className="security-center-header">
        <div>
          <span className="sc-eyebrow">
            SECURECLOUD · PRIVACY BY DESIGN
          </span>

          <h1>Security Center</h1>

          <p>
            Understand how SecureCloud protects your files,
            manages access and supports data integrity.
          </p>
        </div>

        <div className="sc-header-icon">
          ◈
        </div>
      </header>

      {/* SECURITY OVERVIEW */}

      <section className="sc-overview">

        <div className="sc-overview-content">
          <span className="sc-overview-label">
            SECURITY ARCHITECTURE
          </span>

          <h2>
            Your files. Your access. Your control.
          </h2>

          <p>
            SecureCloud combines authenticated access,
            file fingerprinting, cloud storage and
            ownership records to provide a structured
            approach to secure file management.
          </p>

          <div className="sc-overview-footer">
            <span className="sc-status-dot" />
            Security foundation overview
          </div>
        </div>

        <div className="sc-shield-graphic">
          <div className="sc-shield-inner">
            <span>◇</span>
          </div>
        </div>

      </section>

      {/* SUMMARY */}

      <section className="sc-stats-grid">

        <article className="sc-stat-card">
          <span>SECURITY COMPONENTS</span>
          <strong>{protectionFeatures.length}</strong>
          <p>Components in the architecture</p>
        </article>

        <article className="sc-stat-card sc-stat-sage">
          <span>IMPLEMENTED</span>
          <strong>{activeCount}</strong>
          <p>Available foundation components</p>
        </article>

        <article className="sc-stat-card sc-stat-butter">
          <span>UNDER DEVELOPMENT</span>
          <strong>{pendingCount}</strong>
          <p>Features awaiting implementation</p>
        </article>

      </section>

      {/* PROTECTION FEATURES */}

      <section className="sc-features-section">

        <div className="sc-section-heading">
          <div>
            <span className="sc-eyebrow">
              PROTECTION FRAMEWORK
            </span>

            <h2>How SecureCloud protects your files</h2>

            <p>
              Overview of the security components and their
              current implementation status.
            </p>
          </div>
        </div>

        <div className="sc-feature-grid">

          {protectionFeatures.map((feature) => (
            <article
              className="sc-feature-card"
              key={feature.number}
            >

              <div className="sc-feature-top">
                <div className="sc-feature-icon">
                  {feature.icon}
                </div>

                <span className="sc-feature-number">
                  {feature.number}
                </span>
              </div>

              <h3>{feature.title}</h3>

              <p>{feature.description}</p>

              <div className="sc-feature-bottom">
                <span
                  className={
                    feature.active
                      ? 'sc-feature-status sc-status-active'
                      : 'sc-feature-status sc-status-pending'
                  }
                >
                  <span className="sc-status-dot" />
                  {feature.status}
                </span>
              </div>

            </article>
          ))}

        </div>

      </section>

      {/* SECURITY PRINCIPLES */}

      <section className="sc-principles-section">

        <div className="sc-section-heading">
          <div>
            <span className="sc-eyebrow">
              CORE PRINCIPLES
            </span>

            <h2>Privacy by design</h2>

            <p>
              The principles behind SecureCloud's security architecture.
            </p>
          </div>
        </div>

        <div className="sc-principles-grid">

          <article className="sc-principle-card">
            <span>01</span>
            <h3>Authentication first</h3>
            <p>
              Users must authenticate before accessing
              protected backend operations.
            </p>
          </article>

          <article className="sc-principle-card">
            <span>02</span>
            <h3>Ownership separation</h3>
            <p>
              Physical file storage and individual user
              ownership records are maintained separately.
            </p>
          </article>

          <article className="sc-principle-card">
            <span>03</span>
            <h3>Content integrity</h3>
            <p>
              SHA-256 fingerprints help identify identical
              file content.
            </p>
          </article>

          <article className="sc-principle-card">
            <span>04</span>
            <h3>Controlled access</h3>
            <p>
              Authentication and authorization checks
              must protect every file operation.
            </p>
          </article>

        </div>

      </section>

      {/* IMPORTANT SECURITY NOTE */}

      <section className="sc-security-note">
        <div className="sc-note-icon">!</div>

        <div>
          <h3>Important security information</h3>

          <p>
            A matching SHA-256 fingerprint identifies
            identical content, but it does not independently
            prove file ownership or authorize access.
            SecureCloud's challenge-response verification
            and persistent security audit logging are
            still pending implementation.
          </p>
        </div>
      </section>

      <footer className="sc-footer">
        <span>SECURECLOUD © 2026</span>
        <span>PRIVATE STORAGE · OWNERSHIP VERIFICATION · CONTROLLED ACCESS</span>
      </footer>

    </main>
  );
}
