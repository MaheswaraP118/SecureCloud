
import { useCallback, useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/useAuth';
import { getUserFiles, type UserFile } from '../lib/api';
import MyFiles from './MyFiles';
import SharedFiles from './SharedFiles';
import './Dashboard.css';
import Deduplication from './Deduplication';
import Ownership from './Ownership';
import SecurityActivity from './SecurityActivity';
import Settings from './Settings';
import SecurityCenter from './SecurityCenter';
// ------------------------------------------
// Dashboard navigation
// ------------------------------------------

const navigation = [
  { icon: '◫', label: 'Overview' },
  { icon: '▤', label: 'My Files' },
  { icon: '▧', label: 'Shared Files' },
  { icon: '◈', label: 'Deduplication' },
  { icon: '⬡', label: 'Ownership' },
  { icon: '⌁', label: 'Security Activity' },
];

// ------------------------------------------
// Utility functions
// ------------------------------------------

function formatFileSize(bytes: number) {
  if (bytes === 0) return '0 Bytes';

  const units = ['Bytes', 'KB', 'MB', 'GB', 'TB'];

  const index = Math.min(
    Math.floor(Math.log(bytes) / Math.log(1024)),
    units.length - 1
  );

  return `${(bytes / Math.pow(1024, index)).toFixed(1)} ${units[index]}`;
}

function formatFileDate(date: string) {
  return new Date(date).toLocaleDateString('en-IN', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
  });
}

function getFileType(file: UserFile) {
  const extension = file.originalName.split('.').pop()?.toUpperCase();
  const mime = (file.mimeType || '').toLowerCase();

  if (mime.startsWith('image/')) return 'IMAGE FILE';
  if (mime.includes('pdf')) return 'PDF DOCUMENT';

  if (mime.includes('spreadsheet') || mime.includes('excel')) {
    return 'SPREADSHEET';
  }

  if (mime.includes('word') || mime.includes('document')) {
    return 'WORD DOCUMENT';
  }

  if (mime.startsWith('text/')) return 'TEXT FILE';

  return extension ? `${extension} FILE` : 'FILE';
}

function getFileMark(file: UserFile) {
  const extension = file.originalName.split('.').pop()?.toUpperCase();

  return extension && extension.length <= 4 ? extension : 'FILE';
}

// ------------------------------------------
// Dashboard component
// ------------------------------------------

export default function Dashboard() {
  const { user, signOut } = useAuth();
  const navigate = useNavigate();

  const [loggingOut, setLoggingOut] = useState(false);
  const [activeNav, setActiveNav] = useState('Overview');
  const [profileOpen, setProfileOpen] = useState(false);

  const [files, setFiles] = useState<UserFile[]>([]);
  const [filesLoading, setFilesLoading] = useState(true);
  const [filesError, setFilesError] = useState('');

  // ------------------------------------------
  // Load files for dashboard overview
  // ------------------------------------------

  const loadFiles = useCallback(async () => {
    try {
      setFilesLoading(true);
      setFilesError('');

      const result = await getUserFiles();
      setFiles(result);
    } catch (error) {
      setFilesError(
        error instanceof Error
          ? error.message
          : 'Unable to load dashboard data.'
      );
    } finally {
      setFilesLoading(false);
    }
  }, []);

  useEffect(() => {
    loadFiles();
  }, [loadFiles]);

  // ------------------------------------------
  // User information
  // ------------------------------------------

  const displayName =
    typeof user?.user_metadata?.full_name === 'string'
      ? user.user_metadata.full_name
      : user?.email?.split('@')[0] ?? 'User';

  const initials = displayName
    .split(' ')
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0].toUpperCase())
    .join('');

  // ------------------------------------------
  // Logout
  // ------------------------------------------

  const handleLogout = async () => {
    try {
      setLoggingOut(true);

      const { error } = await signOut();

      if (error) {
        console.error('Logout failed:', error.message);
        setLoggingOut(false);
        return;
      }

      navigate('/login', { replace: true });
    } catch (error) {
      console.error('Logout failed:', error);
      setLoggingOut(false);
    }
  };

  // ------------------------------------------
  // Dashboard statistics
  // ------------------------------------------

  const totalStorage = files.reduce(
    (total, file) => total + file.size,
    0
  );

  const recentFiles = files.slice(0, 3);

  // ------------------------------------------
  // Dashboard layout
  // ------------------------------------------

  return (
    <main className="dashboard-layout">

      {/* SIDEBAR */}

      <aside className="dashboard-sidebar">

        <div className="dashboard-brand">
          <div className="dashboard-brand-symbol">S</div>

          <div>
            <div className="dashboard-brand-name">
              SECURECLOUD
            </div>

            <div className="dashboard-brand-subtitle">
              PRIVATE INFRASTRUCTURE
            </div>
          </div>
        </div>

        <div className="sidebar-workspace">
          <span className="workspace-dot" />
          PERSONAL WORKSPACE
          <span className="workspace-arrow">⌄</span>
        </div>

        <div className="sidebar-section-label">
          WORKSPACE
        </div>

        <nav className="dashboard-nav">
          {navigation.map((item) => (
            <button
              key={item.label}
              type="button"
              className={`dashboard-nav-item ${
                activeNav === item.label ? 'active' : ''
              }`}
              onClick={() => setActiveNav(item.label)}
            >
              <span className="nav-icon">{item.icon}</span>
              <span>{item.label}</span>

              {item.label === 'Security Activity' && (
                <span className="nav-indicator" />
              )}
            </button>
          ))}
        </nav>

        <div className="sidebar-bottom">

          <button
  type="button"
  className="sidebar-plan"
  onClick={() => setActiveNav('Security Center')}
  aria-label="Open Security Center"
>
  <span className="plan-icon">◇</span>

  <span className="sidebar-plan-text">
    <strong>Secure workspace</strong>
    <span>Privacy by design</span>
  </span>
</button>

          <button
            type="button"
            className="sidebar-settings"
            onClick={() => setActiveNav('Settings')}
          >
            <span>⚙</span> Settings
          </button>

          <div className="sidebar-user">

            <div className="user-avatar">
              {initials || 'U'}
            </div>

            <div className="sidebar-user-info">
              <strong>{displayName}</strong>
              <span>{user?.email ?? 'No email available'}</span>
            </div>

            <button
              type="button"
              className="logout-button"
              onClick={handleLogout}
              disabled={loggingOut}
              title="Sign out"
              aria-label="Sign out"
            >
              {loggingOut ? '…' : '↗'}
            </button>

          </div>
        </div>
      </aside>

      {/* MAIN DASHBOARD */}

      <section className="dashboard-main">

        {/* TOPBAR */}

        <header className="dashboard-topbar">

          <div className="breadcrumb">
            WORKSPACE <span>/</span> {activeNav.toUpperCase()}
          </div>

          <div className="topbar-actions">

            <div className="system-status">
              <span className="status-dot" />
              SESSION ACTIVE
            </div>

            <div className="topbar-date">
              SECURE WORKSPACE
            </div>

            <div className="profile-menu">
              <button
                type="button"
                className="topbar-avatar"
                onClick={() => setProfileOpen((previous) => !previous)}
                aria-label="Open account profile"
                aria-expanded={profileOpen}
                aria-haspopup="true"
              >
                {initials || 'U'}
              </button>

              {profileOpen && (
                <div className="profile-dropdown">
                  <div className="profile-dropdown-header">
                    <div className="profile-dropdown-avatar">
                      {initials || 'U'}
                    </div>

                    <div className="profile-dropdown-identity">
                      <strong>{displayName}</strong>
                      <span>{user?.email ?? 'No email available'}</span>
                      <small>Authenticated account</small>
                    </div>
                  </div>

                  <div className="profile-dropdown-details">
                    <div>
                      <span>ACCOUNT PROVIDER</span>
                      <strong>
                        {user?.app_metadata?.provider ?? 'Email'}
                      </strong>
                    </div>

                    <div>
                      <span>ACCOUNT CREATED</span>
                      <strong>
                        {user?.created_at
                          ? new Date(user.created_at).toLocaleDateString(
                              'en-IN',
                              {
                                day: '2-digit',
                                month: 'long',
                                year: 'numeric',
                              }
                            )
                          : 'Not available'}
                      </strong>
                    </div>

                    <div>
                      <span>ACCOUNT STATUS</span>
                      <strong className="profile-active">
                        {user ? 'Active' : 'Not signed in'}
                      </strong>
                    </div>
                  </div>

                  <button
                    type="button"
                    className="profile-menu-link"
                    onClick={() => {
                      setActiveNav('Settings');
                      setProfileOpen(false);
                    }}
                  >
                    Account settings
                  </button>

                  <button
                    type="button"
                    className="profile-menu-link profile-logout"
                    onClick={() => {
                      setProfileOpen(false);
                      void handleLogout();
                    }}
                    disabled={loggingOut}
                  >
                    {loggingOut ? 'Signing out...' : 'Sign out'}
                  </button>
                </div>
              )}
            </div>

          </div>
        </header>

        <div className="dashboard-content">

          {/* OVERVIEW PAGE */}

          {activeNav === 'Overview' ? (

            <>

              {/* WELCOME SECTION */}

              <section className="dashboard-welcome">

                <div>
                  <div className="dashboard-eyebrow">
                    YOUR PRIVATE DIGITAL SPACE
                  </div>

                  <h1>
                    A clearer view.
                    <br />
                    <span>Complete control.</span>
                  </h1>

                  <p>
                    Welcome back, {displayName}.
                    Your secure workspace is ready.
                  </p>
                </div>

                <div className="welcome-decoration">
                  <div className="decoration-circle circle-one" />
                  <div className="decoration-circle circle-two" />
                  <div className="decoration-center">S</div>
                  <span>PRIVATE BY DESIGN</span>
                </div>

              </section>

              {/* OVERVIEW HEADING */}

              <section className="overview-heading">

                <div>
                  <h2>Workspace overview</h2>
                  <p>A snapshot of your cloud environment.</p>
                </div>

                <div className="overview-period">
                  YOUR WORKSPACE
                </div>

              </section>

              {/* DASHBOARD STATISTICS */}

              <section className="dashboard-stats">

                <article className="stat-card">
                  <div className="stat-top">
                    <span>FILES STORED</span>
                    <span className="stat-symbol">▤</span>
                  </div>

                  <strong>
                    {filesLoading ? '—' : files.length}
                  </strong>

                  <div className="stat-description">
                    Files in your workspace
                  </div>

                  <div className="stat-footer">
                    LIVE DATABASE COUNT
                  </div>
                </article>

                <article className="stat-card stat-card-dark">
                  <div className="stat-top">
                    <span>STORAGE USED</span>
                    <span className="stat-symbol">◉</span>
                  </div>

                  <strong>
                    {filesLoading ? '—' : formatFileSize(totalStorage)}
                  </strong>

                  <div className="stat-description">
                    Total size of your registered files
                  </div>

                  <div className="stat-footer">
                    LIVE FILE METADATA
                  </div>
                </article>

                <article className="stat-card">
                  <div className="stat-top">
                    <span>DUPLICATE FILES</span>
                    <span className="stat-symbol terracotta">◇</span>
                  </div>

                  <strong>—</strong>

                  <div className="stat-description">
                    Deduplication analytics coming next
                  </div>

                  <div className="stat-footer">
                    NOT YET CALCULATED
                  </div>
                </article>

                <article className="stat-card">
                  <div className="stat-top">
                    <span>SECURITY STATUS</span>
                    <span className="stat-symbol sage">⬡</span>
                  </div>

                  <strong className="secure-label">
                    Authenticated
                  </strong>

                  <div className="stat-description">
                    Signed-in session detected
                  </div>

                  <div className="stat-footer">
                    SESSION INDICATOR
                  </div>
                </article>

              </section>

              {/* RECENT FILES AND SECURITY OVERVIEW */}

              <section className="dashboard-lower-grid">

                <article className="dashboard-panel recent-panel">

                  <div className="panel-heading">

                    <div>
                      <span className="panel-eyebrow">
                        YOUR WORKSPACE
                      </span>

                      <h3>Recent files</h3>
                    </div>

                    <button
                      type="button"
                      className="text-action"
                      onClick={() => setActiveNav('My Files')}
                    >
                      View all ↗
                    </button>

                  </div>

                  <div className="recent-file-list">

                    {filesLoading ? (
                      <p>Loading your files...</p>
                    ) : filesError ? (
                      <p role="alert">{filesError}</p>
                    ) : recentFiles.length === 0 ? (
                      <p>No files uploaded yet.</p>
                    ) : (
                      recentFiles.map((file) => (
                        <div className="recent-file" key={file.id}>

                          <div className="file-type-icon">
                            {getFileMark(file)}
                          </div>

                          <div className="file-details">
                            <strong>{file.originalName}</strong>
                            <span>{getFileType(file)}</span>
                          </div>

                          <div className="file-meta">
                            <strong>
                              {formatFileSize(file.size)}
                            </strong>

                            <span>
                              {formatFileDate(file.uploadedAt)}
                            </span>
                          </div>

                        </div>
                      ))
                    )}

                  </div>

                  <div className="sample-note">
                    LIVE FILE DATA — SUPABASE DATABASE
                  </div>

                </article>

                <article className="dashboard-panel security-panel">

                  <div className="panel-heading">

                    <div>
                      <span className="panel-eyebrow">
                        PROTECTION LAYER
                      </span>

                      <h3>Security overview</h3>
                    </div>

                    <div className="security-mark">◇</div>

                  </div>

                  <div className="security-illustration">
                    <div className="security-ring ring-one" />
                    <div className="security-ring ring-two" />
                    <div className="security-shield">✓</div>
                  </div>

                  <h4>Your workspace. Your permissions.</h4>

                  <p>
                    Authentication is connected. File-level
                    authorization and ownership verification
                    will be integrated in the next stages.
                  </p>

                  <div className="security-footer">
                    <span className="status-dot" />
                    AUTHENTICATED SESSION
                  </div>

                </article>

              </section>

            </>
) : activeNav === 'My Files' ? (
  <MyFiles />
) : activeNav === 'Shared Files' ? (
  <SharedFiles />
) : activeNav === 'Deduplication' ? (
  <Deduplication />
) : activeNav === 'Ownership' ? (
  <Ownership />
) : activeNav === 'Security Activity' ? (
  <SecurityActivity />
) : activeNav === 'Settings' ? (
  <Settings />
) : activeNav === 'Security Center' ? (
  <SecurityCenter />
) : (

            /* OTHER PAGES — CONNECT SEPARATELY */

            <section className="dashboard-panel recent-panel">

              <div className="panel-heading">
                <div>
                  <span className="panel-eyebrow">
                    SECURECLOUD WORKSPACE
                  </span>

                  <h3>{activeNav}</h3>
                </div>
              </div>

              <p>
                This page will be connected to its separate
                component.
              </p>

            </section>

          )}

          {/* FOOTER */}

          <footer className="dashboard-footer">

            <span>SECURECLOUD © 2026</span>

            <span>
              PRIVATE STORAGE · OWNERSHIP VERIFICATION · CONTROLLED ACCESS
            </span>

          </footer>

        </div>
      </section>
    </main>
  );
}
