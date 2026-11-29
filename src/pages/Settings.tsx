
import { useAuth } from '../context/useAuth';
import './Settings.css';

export default function Settings() {
  const { user } = useAuth();

  const displayName =
    typeof user?.user_metadata?.full_name === 'string'
      ? user.user_metadata.full_name
      : user?.email?.split('@')[0] || 'User';

  const createdAt = user?.created_at
    ? new Date(user.created_at).toLocaleDateString('en-IN', {
        day: '2-digit',
        month: 'long',
        year: 'numeric',
      })
    : 'Not available';

  const authProvider =
    user?.app_metadata?.provider || 'Email';

  return (
    <main className="settings-page">

      {/* HEADER */}

      <header className="settings-header">
        <div>
          <span className="settings-eyebrow">
            ACCOUNT & WORKSPACE
          </span>

          <h1>Settings</h1>

          <p>
            View your account information and SecureCloud
            workspace configuration.
          </p>
        </div>
      </header>

      {/* ACCOUNT PROFILE */}

      <section className="settings-section">

        <div className="settings-section-heading">
          <span className="settings-eyebrow">
            PERSONAL INFORMATION
          </span>

          <h2>Account profile</h2>

          <p>Your authenticated SecureCloud account details.</p>
        </div>

        <div className="settings-profile">

          <div className="settings-avatar">
            {displayName.charAt(0).toUpperCase()}
          </div>

          <div className="settings-profile-info">
            <h3>{displayName}</h3>
            <p>{user?.email || 'Email unavailable'}</p>

            <span className="settings-account-badge">
              Authenticated account
            </span>
          </div>

        </div>

        <div className="settings-details-grid">

          <div className="settings-detail">
            <span>DISPLAY NAME</span>
            <strong>{displayName}</strong>
          </div>

          <div className="settings-detail">
            <span>EMAIL ADDRESS</span>
            <strong>{user?.email || 'Not available'}</strong>
          </div>

          <div className="settings-detail">
            <span>AUTHENTICATION PROVIDER</span>
            <strong>{authProvider}</strong>
          </div>

          <div className="settings-detail">
            <span>ACCOUNT CREATED</span>
            <strong>{createdAt}</strong>
          </div>

        </div>

      </section>

      {/* SECURITY SETTINGS */}

      <section className="settings-section">

        <div className="settings-section-heading">
          <span className="settings-eyebrow">
            ACCOUNT PROTECTION
          </span>

          <h2>Security information</h2>

          <p>
            Information about the security services currently
            connected to your account.
          </p>
        </div>

        <div className="settings-option-list">

          <article className="settings-option">
            <div className="settings-option-icon">◈</div>

            <div className="settings-option-content">
              <strong>Authentication</strong>
              <span>
                Account authentication is handled through
                Supabase Auth.
              </span>
            </div>

            <span className="settings-status">
              Connected
            </span>
          </article>

          <article className="settings-option">
            <div className="settings-option-icon">▤</div>

            <div className="settings-option-content">
              <strong>Protected file access</strong>
              <span>
                Backend endpoints validate authenticated
                user access to file operations.
              </span>
            </div>

            <span className="settings-status">
              Configured
            </span>
          </article>

          <article className="settings-option">
            <div className="settings-option-icon">◇</div>

            <div className="settings-option-content">
              <strong>Ownership verification</strong>
              <span>
                Challenge-response verification is planned
                for the next implementation stage.
              </span>
            </div>

            <span className="settings-pending">
              Pending
            </span>
          </article>

        </div>

      </section>

      {/* WORKSPACE INFORMATION */}

      <section className="settings-section">

        <div className="settings-section-heading">
          <span className="settings-eyebrow">
            APPLICATION CONFIGURATION
          </span>

          <h2>Workspace information</h2>

          <p>Current SecureCloud application configuration.</p>
        </div>

        <div className="settings-details-grid">

          <div className="settings-detail">
            <span>APPLICATION</span>
            <strong>SecureCloud</strong>
          </div>

          <div className="settings-detail">
            <span>STORAGE SERVICE</span>
            <strong>Supabase Storage</strong>
          </div>

          <div className="settings-detail">
            <span>DATABASE</span>
            <strong>Supabase PostgreSQL</strong>
          </div>

          <div className="settings-detail">
            <span>FILE FINGERPRINTING</span>
            <strong>SHA-256</strong>
          </div>

        </div>

      </section>

      {/* INFORMATION */}

      <section className="settings-footer-card">

        <div className="settings-footer-symbol">
          S
        </div>

        <div>
          <h3>SecureCloud</h3>

          <p>
            Private storage. Verified ownership.
            Controlled access.
          </p>

          <span>VERSION 1.0 · 2026</span>
        </div>

      </section>

    </main>
  );
}
