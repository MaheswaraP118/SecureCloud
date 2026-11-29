
import { useCallback, useEffect, useMemo, useState } from 'react';
import { getUserFiles, type UserFile } from '../lib/api';
import './Deduplication.css';

type DuplicateGroup = {
  hash: string;
  files: UserFile[];
  size: number;
};

function formatSize(bytes: number): string {
  if (!Number.isFinite(bytes) || bytes <= 0) return '0 Bytes';

  const units = ['Bytes', 'KB', 'MB', 'GB', 'TB'];
  const index = Math.min(
    Math.floor(Math.log(bytes) / Math.log(1024)),
    units.length - 1
  );

  return `${(bytes / Math.pow(1024, index)).toFixed(
    index === 0 ? 0 : 2
  )} ${units[index]}`;
}

function shortHash(hash: string): string {
  if (hash.length <= 24) return hash;
  return `${hash.slice(0, 12)}...${hash.slice(-8)}`;
}

export default function Deduplication() {
  const [files, setFiles] = useState<UserFile[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const loadFiles = useCallback(async () => {
    try {
      setLoading(true);
      setError('');

      const result = await getUserFiles();
      setFiles(result);
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : 'Unable to load deduplication data.'
      );
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadFiles();
  }, [loadFiles]);

  const statistics = useMemo(() => {
    const totalFiles = files.length;

    const logicalStorage = files.reduce(
      (total, file) => total + Math.max(0, file.size || 0),
      0
    );

    // Group files using their SHA-256 fingerprint.
    // Files without a hash are treated as separate files.
    const groups = new Map<string, UserFile[]>();

    files.forEach((file) => {
      const key = file.sha256Hash
        ? `hash:${file.sha256Hash}`
        : `file:${file.id}`;

      const existing = groups.get(key) || [];
      existing.push(file);
      groups.set(key, existing);
    });

    const uniqueFiles = groups.size;

    const uniqueStorage = Array.from(groups.values()).reduce(
      (total, group) => {
        return total + Math.max(0, group[0]?.size || 0);
      },
      0
    );

    const duplicateFiles = totalFiles - uniqueFiles;

    const storageSaved = Math.max(
      0,
      logicalStorage - uniqueStorage
    );

    const savingsPercentage =
      logicalStorage > 0
        ? (storageSaved / logicalStorage) * 100
        : 0;

    const duplicateGroups: DuplicateGroup[] = [];

    groups.forEach((group, key) => {
      if (group.length > 1 && key.startsWith('hash:')) {
        duplicateGroups.push({
          hash: group[0].sha256Hash!,
          files: group,
          size: group[0].size,
        });
      }
    });

    return {
      totalFiles,
      uniqueFiles,
      duplicateFiles,
      logicalStorage,
      uniqueStorage,
      storageSaved,
      savingsPercentage,
      duplicateGroups,
    };
  }, [files]);

  return (
    <main className="dedup-page">

      {/* PAGE HEADER */}

      <header className="dedup-header">
        <div>
          <span className="dedup-eyebrow">
            STORAGE OPTIMIZATION
          </span>

          <h1>Deduplication</h1>

          <p>
            Monitor duplicate detection and storage efficiency
            through SHA-256 file fingerprinting.
          </p>
        </div>

        <button
          type="button"
          className="dedup-refresh-button"
          onClick={loadFiles}
          disabled={loading}
        >
          ↻ {loading ? 'Refreshing...' : 'Refresh data'}
        </button>
      </header>

      {error && (
        <div className="dedup-error" role="alert">
          {error}
        </div>
      )}

      {/* STATISTICS */}

      <section className="dedup-stats">

        <article className="dedup-stat-card">
          <span>TOTAL FILE RECORDS</span>

          <strong>
            {loading ? '—' : statistics.totalFiles}
          </strong>

          <p>Registered files in your account</p>
        </article>

        <article className="dedup-stat-card dedup-highlight">
          <span>UNIQUE FILES</span>

          <strong>
            {loading ? '—' : statistics.uniqueFiles}
          </strong>

          <p>Distinct SHA-256 fingerprints</p>
        </article>

        <article className="dedup-stat-card">
          <span>DUPLICATE RECORDS</span>

          <strong>
            {loading ? '—' : statistics.duplicateFiles}
          </strong>

          <p>Additional copies of existing content</p>
        </article>

        <article className="dedup-stat-card dedup-sage">
          <span>STORAGE SAVED</span>

          <strong>
            {loading ? '—' : formatSize(statistics.storageSaved)}
          </strong>

          <p>Estimated savings within your account</p>
        </article>

      </section>

      {/* STORAGE COMPARISON */}

      <section className="dedup-storage-panel">

        <div className="dedup-section-heading">
          <div>
            <span className="dedup-eyebrow">
              STORAGE ANALYSIS
            </span>

            <h2>Storage efficiency</h2>

            <p>
              Comparison of logical file size and deduplicated
              content size.
            </p>
          </div>

          <div className="dedup-percentage">
            <strong>
              {loading
                ? '—'
                : `${statistics.savingsPercentage.toFixed(1)}%`}
            </strong>

            <span>ESTIMATED SAVINGS</span>
          </div>
        </div>

        <div className="dedup-storage-comparison">

          <div className="dedup-storage-row">
            <div>
              <span>Logical storage</span>

              <strong>
                {loading
                  ? '—'
                  : formatSize(statistics.logicalStorage)}
              </strong>
            </div>

            <div className="dedup-progress-track">
              <div className="dedup-progress-fill logical-fill" />
            </div>
          </div>

          <div className="dedup-storage-row">
            <div>
              <span>Unique content size</span>

              <strong>
                {loading
                  ? '—'
                  : formatSize(statistics.uniqueStorage)}
              </strong>
            </div>

            <div className="dedup-progress-track">
              <div
                className="dedup-progress-fill unique-fill"
                style={{
                  width: loading
                    ? '0%'
                    : `${
                        statistics.logicalStorage > 0
                          ? (statistics.uniqueStorage /
                              statistics.logicalStorage) *
                            100
                          : 0
                      }%`,
                }}
              />
            </div>
          </div>

        </div>

        <div className="dedup-storage-note">
          <span>◇</span>
          Calculations are based on your registered file
          metadata and matching SHA-256 fingerprints.
        </div>

      </section>

      {/* DUPLICATE FILE DETAILS */}

      <section className="dedup-duplicate-panel">

        <div className="dedup-section-heading">
          <div>
            <span className="dedup-eyebrow">
              CONTENT MATCHING
            </span>

            <h2>Detected duplicate groups</h2>

            <p>
              Files with identical SHA-256 fingerprints.
            </p>
          </div>

          <span className="dedup-group-count">
            {loading
              ? '—'
              : `${statistics.duplicateGroups.length} GROUPS`}
          </span>
        </div>

        {loading ? (

          <div className="dedup-empty-state">
            Loading deduplication records...
          </div>

        ) : statistics.duplicateGroups.length === 0 ? (

          <div className="dedup-empty-state">
            <div className="dedup-empty-icon">◇</div>

            <h3>No duplicate files detected</h3>

            <p>
              When multiple registered files have identical
              SHA-256 fingerprints, their matching groups
              will appear here.
            </p>
          </div>

        ) : (

          <div className="dedup-groups-list">
            {statistics.duplicateGroups.map((group) => (

              <article
                className="dedup-group-card"
                key={group.hash}
              >

                <div className="dedup-group-header">
                  <div>
                    <span className="dedup-group-label">
                      SHA-256 FINGERPRINT
                    </span>

                    <code title={group.hash}>
                      {shortHash(group.hash)}
                    </code>
                  </div>

                  <span className="dedup-match-badge">
                    {group.files.length} MATCHES
                  </span>
                </div>

                <div className="dedup-group-files">
                  {group.files.map((file) => (
                    <div
                      className="dedup-group-file"
                      key={file.id}
                    >
                      <div className="dedup-file-icon">
                        {file.originalName
                          .split('.')
                          .pop()
                          ?.slice(0, 4)
                          .toUpperCase() || 'FILE'}
                      </div>

                      <div className="dedup-file-info">
                        <strong>{file.originalName}</strong>

                        <span>
                          {new Date(
                            file.uploadedAt
                          ).toLocaleDateString('en-IN')}
                        </span>
                      </div>

                      <span className="dedup-file-size">
                        {formatSize(file.size)}
                      </span>
                    </div>
                  ))}
                </div>

                <div className="dedup-group-footer">
                  <span>IDENTICAL CONTENT DETECTED</span>

                  <strong>
                    {formatSize(group.size)} per copy
                  </strong>
                </div>

              </article>

            ))}
          </div>

        )}

      </section>

      {/* PROCESS INFORMATION */}

      <section className="dedup-process-panel">

        <div className="dedup-process-icon">⌘</div>

        <div>
          <span className="dedup-eyebrow">
            HOW IT WORKS
          </span>

          <h3>SHA-256 fingerprinting</h3>

          <p>
            SecureCloud generates a SHA-256 hash for each uploaded
            file. When identical content is detected, the existing
            physical blob can be reused while maintaining a
            separate ownership record for each registered file.
          </p>
        </div>

      </section>

      <p className="dedup-disclaimer">
        These metrics describe the current user's registered files.
        They are not platform-wide storage statistics.
      </p>

    </main>
  );
}
