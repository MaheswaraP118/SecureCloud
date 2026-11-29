
import { useCallback, useEffect, useState } from 'react';
import { getUserFiles, type UserFile } from '../lib/api';
import './Ownership.css';

function formatSize(bytes: number) {
  if (!Number.isFinite(bytes) || bytes <= 0) return '0 Bytes';

  const units = ['Bytes', 'KB', 'MB', 'GB'];
  const index = Math.min(
    Math.floor(Math.log(bytes) / Math.log(1024)),
    units.length - 1
  );

  return `${(bytes / Math.pow(1024, index)).toFixed(
    index === 0 ? 0 : 2
  )} ${units[index]}`;
}

export default function Ownership() {
  const [files, setFiles] = useState<UserFile[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [search, setSearch] = useState('');

  const loadOwnershipRecords = useCallback(async () => {
    try {
      setLoading(true);
      setError('');

      const result = await getUserFiles();
      setFiles(result);
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : 'Unable to load ownership records.'
      );
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadOwnershipRecords();
  }, [loadOwnershipRecords]);

  const filteredFiles = files.filter((file) =>
    file.originalName.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <main className="ownership-page">

      <header className="ownership-header">
        <div>
          <span className="ownership-eyebrow">
            ACCESS CONTROL & VERIFICATION
          </span>

          <h1>Ownership</h1>

          <p>
            View your registered files and their ownership information.
          </p>
        </div>

        <button
          type="button"
          className="ownership-refresh"
          onClick={loadOwnershipRecords}
          disabled={loading}
        >
          ↻ {loading ? 'Loading...' : 'Refresh records'}
        </button>
      </header>

      {error && (
        <div className="ownership-error" role="alert">
          {error}
        </div>
      )}

      <section className="ownership-stats">

        <article className="ownership-stat-card">
          <span>REGISTERED FILES</span>
          <strong>{loading ? '—' : files.length}</strong>
          <p>Files linked to your account</p>
        </article>

        <article className="ownership-stat-card ownership-sage">
          <span>OWNERSHIP RECORDS</span>
          <strong>{loading ? '—' : files.length}</strong>
          <p>Registered user-file relationships</p>
        </article>

        <article className="ownership-stat-card ownership-butter">
          <span>VERIFICATION SYSTEM</span>
          <strong>—</strong>
          <p>Challenge-response integration pending</p>
        </article>

      </section>

      <section className="ownership-info-panel">
        <div className="ownership-info-icon">◇</div>

        <div>
          <span className="ownership-eyebrow">
            OWNERSHIP MANAGEMENT
          </span>

          <h2>How ownership works in SecureCloud</h2>

          <p>
            When a file is uploaded, SecureCloud creates an ownership
            record linking that file to the authenticated user.
            Multiple users can have separate ownership records for
            the same deduplicated physical file.
          </p>
        </div>
      </section>

      <section className="ownership-records-panel">

        <div className="ownership-records-heading">
          <div>
            <span className="ownership-eyebrow">
              PERSONAL FILE REGISTRY
            </span>

            <h2>Your ownership records</h2>

            <p>
              Files currently registered under your account.
            </p>
          </div>
        </div>

        <div className="ownership-toolbar">
          <div className="ownership-search">
            <span>⌕</span>

            <input
              type="text"
              placeholder="Search registered files..."
              value={search}
              onChange={(event) => setSearch(event.target.value)}
            />
          </div>
        </div>

        {loading ? (

          <div className="ownership-empty">
            Loading ownership records...
          </div>

        ) : error ? (

          <div className="ownership-empty">
            Ownership records could not be loaded.
          </div>

        ) : filteredFiles.length === 0 ? (

          <div className="ownership-empty">
            <div className="ownership-empty-icon">◇</div>

            <h3>
              {search
                ? 'No matching files found'
                : 'No ownership records yet'}
            </h3>

            <p>
              {search
                ? 'Try another file name.'
                : 'Upload a file through My Files to create an ownership record.'}
            </p>
          </div>

        ) : (

          <div className="ownership-table-wrapper">
            <table className="ownership-table">
              <thead>
                <tr>
                  <th>FILE NAME</th>
                  <th>FILE SIZE</th>
                  <th>REGISTERED ON</th>
                  <th>RECORD STATUS</th>
                </tr>
              </thead>

              <tbody>
                {filteredFiles.map((file) => (
                  <tr key={file.id}>
                    <td>
                      <div className="ownership-file-name">
                        <span className="ownership-file-icon">
                          {file.originalName
                            .split('.')
                            .pop()
                            ?.slice(0, 3)
                            .toUpperCase() || 'FILE'}
                        </span>

                        <div>
                          <strong>{file.originalName}</strong>
                          <small>
                            {file.sha256Hash
                              ? 'SHA-256 fingerprint available'
                              : 'Fingerprint unavailable'}
                          </small>
                        </div>
                      </div>
                    </td>

                    <td>{formatSize(file.size)}</td>

                    <td>
                      {new Date(file.uploadedAt).toLocaleDateString(
                        'en-IN'
                      )}
                    </td>

                    <td>
                      <span className="ownership-registered-badge">
                        Registered
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

        )}

        <div className="ownership-records-footer">
          Showing {filteredFiles.length} of {files.length} records
        </div>

      </section>

      <section className="ownership-process-panel">
        <span className="ownership-eyebrow">
          NEXT VERIFICATION STAGE
        </span>

        <h3>Proof-of-Ownership verification</h3>

        <p>
          The next backend stage will implement challenge-response
          verification. A user will need to demonstrate possession
          of the file's required content instead of relying only on
          a matching SHA-256 fingerprint.
        </p>

        <span className="ownership-process-status">
          VERIFICATION WORKFLOW NOT YET CONNECTED
        </span>
      </section>

    </main>
  );
}
