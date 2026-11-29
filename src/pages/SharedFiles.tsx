
import { useState } from 'react';
import './SharedFiles.css';

export default function SharedFiles() {
  const [activeFilter, setActiveFilter] = useState('All files');

  const filters = ['All files', 'Shared by me', 'Shared with me'];

  return (
    <div className="shared-files-page">

      <section className="shared-header">
        <div>
          <span className="shared-eyebrow">
            COLLABORATION WORKSPACE
          </span>

          <h1>Shared Files</h1>

          <p>
            Manage files shared between you and other users.
          </p>
        </div>
      </section>

      <section className="shared-stats">

        <article className="shared-stat-card">
          <span>TOTAL SHARED FILES</span>
          <strong>—</strong>
          <p>Files available for sharing</p>
        </article>

        <article className="shared-stat-card">
          <span>SHARED BY ME</span>
          <strong>—</strong>
          <p>Files shared with other users</p>
        </article>

        <article className="shared-stat-card">
          <span>SHARED WITH ME</span>
          <strong>—</strong>
          <p>Files received from other users</p>
        </article>

      </section>

      <section className="shared-content">

        <div className="shared-content-header">
          <div>
            <span className="shared-eyebrow">
              FILE ACCESS
            </span>

            <h2>Your shared collection</h2>

            <p>
              View files shared by you and other workspace users.
            </p>
          </div>
        </div>

        <div className="shared-filter-list">
          {filters.map((filter) => (
            <button
              key={filter}
              type="button"
              className={
                activeFilter === filter ? 'active' : ''
              }
              onClick={() => setActiveFilter(filter)}
            >
              {filter}
            </button>
          ))}
        </div>

        <div className="shared-empty-state">

          <div className="shared-empty-icon">
            <span>⇄</span>
          </div>

          <h3>No shared files yet</h3>

          <p>
            Your shared files will appear here once file-sharing
            functionality is connected.
          </p>

          <span className="shared-empty-note">
            SHARING AND PERMISSION MANAGEMENT NOT YET CONNECTED
          </span>

        </div>

      </section>

    </div>
  );
}
