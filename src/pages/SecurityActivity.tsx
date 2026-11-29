
import { useState } from 'react';
import './SecurityActivity.css';

type SecurityStatus = 'implemented' | 'pending';

const securityItems: {
  title: string;
  description: string;
  status: SecurityStatus;
}[] = [
  {
    title: 'User authentication',
    description: 'Supabase authentication and authenticated sessions.',
    status: 'implemented',
  },
  {
    title: 'Protected file access',
    description: 'Backend authorization for user file operations.',
    status: 'implemented',
  },
  {
    title: 'SHA-256 fingerprinting',
    description: 'File content fingerprint generation for deduplication.',
    status: 'implemented',
  },
  {
    title: 'Ownership verification',
    description: 'Challenge-response proof-of-ownership workflow.',
    status: 'pending',
  },
  {
    title: 'Security audit logging',
    description: 'Persistent recording of security-related events.',
    status: 'pending',
  },
  {
    title: 'Risk monitoring',
    description: 'Detection and tracking of suspicious activities.',
    status: 'pending',
  },
];

export default function SecurityActivity() {
  const [activeFilter, setActiveFilter] = useState('All activity');

  const filters = [
    'All activity',
    'Authentication',
    'File access',
    'Security events',
  ];

  return (
    <main className="security-activity-page">

      {/* PAGE HEADER */}

      <header className="security-activity-header">
        <div>
          <span className="security-activity-eyebrow">
            SECURITY & MONITORING
          </span>

          <h1>Security Activity</h1>

          <p>
            Review security components and monitor activity
            across your SecureCloud workspace.
          </p>
        </div>
      </header>

      {/* SECURITY SUMMARY */}

      <section className="security-summary-grid">

        <article className="security-summary-card">
          <span>SECURITY COMPONENTS</span>
          <strong>{securityItems.length}</strong>
          <p>Components in the security architecture</p>
        </article>

        <article className="security-summary-card security-summary-sage">
          <span>IMPLEMENTED</span>
          <strong>
            {securityItems.filter(
              (item) => item.status === 'implemented'
            ).length}
          </strong>
          <p>Available foundational components</p>
        </article>

        <article className="security-summary-card security-summary-butter">
          <span>PENDING</span>
          <strong>
            {securityItems.filter(
              (item) => item.status === 'pending'
            ).length}
          </strong>
          <p>Components awaiting implementation</p>
        </article>

      </section>

      {/* SECURITY ARCHITECTURE */}

      <section className="security-components-panel">

        <div className="security-panel-heading">
          <div>
            <span className="security-activity-eyebrow">
              SECURITY ARCHITECTURE
            </span>

            <h2>Protection components</h2>

            <p>
              Current implementation status of SecureCloud
              security components.
            </p>
          </div>
        </div>

        <div className="security-components-list">

          {securityItems.map((item, index) => (
            <article
              className="security-component-row"
              key={item.title}
            >

              <div className="security-component-number">
                {String(index + 1).padStart(2, '0')}
              </div>

              <div className="security-component-details">
                <strong>{item.title}</strong>
                <span>{item.description}</span>
              </div>

              <span
                className={`security-component-status ${
                  item.status === 'implemented'
                    ? 'status-implemented'
                    : 'status-pending'
                }`}
              >
                {item.status === 'implemented'
                  ? 'Implemented'
                  : 'Pending'}
              </span>

            </article>
          ))}

        </div>

      </section>

      {/* ACTIVITY LOG */}

      <section className="security-activity-log-panel">

        <div className="security-panel-heading">
          <div>
            <span className="security-activity-eyebrow">
              AUDIT MONITORING
            </span>

            <h2>Activity history</h2>

            <p>
              Security-related events recorded in your workspace.
            </p>
          </div>
        </div>

        <div className="security-activity-filters">
          {filters.map((filter) => (
            <button
              type="button"
              key={filter}
              className={
                activeFilter === filter ? 'active' : ''
              }
              onClick={() => setActiveFilter(filter)}
            >
              {filter}
            </button>
          ))}
        </div>

        <div className="security-activity-empty">

          <div className="security-empty-icon">
            <span>⌁</span>
          </div>

          <h3>No activity records available</h3>

          <p>
            Security activity will appear here after the
            backend audit logging system is implemented.
          </p>

          <span className="security-empty-note">
            AUDIT LOGGING NOT YET CONNECTED
          </span>

        </div>

      </section>

      {/* SECURITY INFORMATION */}

      <section className="security-information-panel">

        <div className="security-information-icon">
          ◈
        </div>

        <div>
          <span className="security-activity-eyebrow">
            SECURITY PRINCIPLE
          </span>

          <h3>Every access must be authorized.</h3>

          <p>
            SecureCloud separates user authentication, file
            ownership and permission checks. A matching
            SHA-256 fingerprint identifies identical content;
            it does not independently establish ownership
            or grant access.
          </p>
        </div>

      </section>

      <p className="security-activity-disclaimer">
        This page displays implementation status. It does not
        represent a live security audit or threat-detection system.
      </p>

    </main>
  );
}
