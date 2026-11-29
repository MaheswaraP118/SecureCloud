
import { useCallback, useEffect, useState } from 'react';

import {
  getUserFiles,
  downloadUserFile,
  type UserFile,
} from '../lib/api';

import UploadTest from '../components/UploadTest';

import './MyFiles.css';

// ------------------------------------------
// Utility functions
// ------------------------------------------

function formatFileSize(bytes: number): string {
  if (bytes === 0) return '0 Bytes';

  const units = ['Bytes', 'KB', 'MB', 'GB', 'TB'];

  const index = Math.min(
    Math.floor(Math.log(bytes) / Math.log(1024)),
    units.length - 1
  );

  return `${(bytes / Math.pow(1024, index)).toFixed(1)} ${units[index]}`;
}

function formatFileDate(date: string): string {
  return new Date(date).toLocaleDateString('en-IN', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
  });
}

function getFileType(file: UserFile): string {
  const extension = file.originalName.split('.').pop()?.toUpperCase();
  const mime = file.mimeType.toLowerCase();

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

function getFileMark(file: UserFile): string {
  const extension = file.originalName.split('.').pop()?.toUpperCase();

  return extension && extension.length <= 4 ? extension : 'FILE';
}

// ------------------------------------------
// My Files component
// ------------------------------------------

export default function MyFiles() {
  const [files, setFiles] = useState<UserFile[]>([]);
  const [filesLoading, setFilesLoading] = useState(true);
  const [filesError, setFilesError] = useState('');

  const [fileSearch, setFileSearch] = useState('');
  const [fileTypeFilter, setFileTypeFilter] = useState('all');

  const [downloadingFileId, setDownloadingFileId] = useState<string | null>(
    null
  );

  const [downloadError, setDownloadError] = useState('');

  // ------------------------------------------
  // Load user's files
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
          : 'Unable to load your files.'
      );
    } finally {
      setFilesLoading(false);
    }
  }, []);

  useEffect(() => {
    loadFiles();
  }, [loadFiles]);

  // ------------------------------------------
  // Handle upload completion
  // ------------------------------------------

  const handleUploadComplete = () => {
    loadFiles();
  };

  // ------------------------------------------
  // Secure file download
  // ------------------------------------------

  const handleDownload = async (fileId: string) => {
    try {
      setDownloadingFileId(fileId);
      setDownloadError('');

      await downloadUserFile(fileId);
    } catch (error) {
      setDownloadError(
        error instanceof Error
          ? error.message
          : 'Unable to download this file.'
      );
    } finally {
      setDownloadingFileId(null);
    }
  };

  // ------------------------------------------
  // Storage statistics
  // ------------------------------------------

  const totalStorage = files.reduce(
    (total, file) => total + file.size,
    0
  );

  // ------------------------------------------
  // Search and file type filtering
  // ------------------------------------------

  const filteredFiles = files.filter((file) => {
    const matchesSearch = file.originalName
      .toLowerCase()
      .includes(fileSearch.toLowerCase());

    const mime = file.mimeType.toLowerCase();

    const matchesType =
      fileTypeFilter === 'all' ||
      (fileTypeFilter === 'images' && mime.startsWith('image/')) ||
      (fileTypeFilter === 'pdf' && mime.includes('pdf')) ||
      (fileTypeFilter === 'documents' &&
        (mime.includes('word') ||
          mime.includes('document') ||
          mime.startsWith('text/')));

    return matchesSearch && matchesType;
  });

  // ------------------------------------------
  // Render page
  // ------------------------------------------

  return (
    <section className="my-files-page">

      {/* PAGE HEADER */}

      <header className="my-files-header">
        <div>
          <h2 className="my-files-heading">My Files</h2>

          <p className="my-files-subtitle">
            Your personal cloud library. Everything organized
            in one secure place.
          </p>
        </div>

        <button
          type="button"
          className="my-files-button"
          onClick={loadFiles}
          disabled={filesLoading}
        >
          {filesLoading ? 'Refreshing...' : '↻ Refresh files'}
        </button>
      </header>

      {/* STORAGE STATISTICS */}

      <section className="my-files-stats">

        <article className="my-files-stat-card">
          <div className="my-files-stat-label">
            TOTAL FILES
          </div>

          <div className="my-files-stat-value">
            {filesLoading ? '—' : files.length}
          </div>

          <div className="my-files-stat-description">
            Files registered to your account
          </div>
        </article>

        <article className="my-files-stat-card butter">
          <div className="my-files-stat-label">
            TOTAL STORAGE
          </div>

          <div className="my-files-stat-value">
            {filesLoading ? '—' : formatFileSize(totalStorage)}
          </div>

          <div className="my-files-stat-description">
            Combined size of your files
          </div>
        </article>

        <article className="my-files-stat-card olive">
          <div className="my-files-stat-label">
            STORAGE STATUS
          </div>

          <div className="my-files-stat-value">
            {filesLoading ? '—' : 'Secure'}
          </div>

          <div className="my-files-stat-description">
            Private cloud workspace
          </div>
        </article>

      </section>

      {/* UPLOAD AREA */}

      <section className="my-files-upload-card">
        <h3 className="my-files-upload-heading">
          Add files to your cloud
        </h3>

        <p className="my-files-upload-description">
          Upload a file to securely store it and check for
          existing duplicates.
        </p>

        <UploadTest onUploadComplete={handleUploadComplete} />
      </section>

      {/* FILE TOOLBAR */}

      <div className="my-files-toolbar">

        <h3 className="my-files-toolbar-title">
          Your file collection
        </h3>

        <div className="my-files-toolbar-actions">

          <label className="my-files-search">
            <span>⌕</span>

            <input
              type="search"
              placeholder="Search your files..."
              value={fileSearch}
              onChange={(event) => setFileSearch(event.target.value)}
            />
          </label>

          <select
            className="my-files-filter"
            value={fileTypeFilter}
            onChange={(event) => setFileTypeFilter(event.target.value)}
            aria-label="Filter files by type"
          >
            <option value="all">All files</option>
            <option value="images">Images</option>
            <option value="pdf">PDF files</option>
            <option value="documents">Documents</option>
          </select>

        </div>
      </div>

      {/* DOWNLOAD ERROR */}

      {downloadError && (
        <div className="my-files-error" role="alert">
          {downloadError}
        </div>
      )}

      {/* FILE COLLECTION */}

      <section className="my-files-list-panel">

        <div className="my-files-list-header">
          <span>FILE NAME</span>
          <span>FILE SIZE</span>
          <span>UPLOADED</span>
          <span>STATUS / ACTION</span>
        </div>

        {filesLoading ? (

          <div className="my-files-loading">
            Loading your files...
          </div>

        ) : filesError ? (

          <div className="my-files-error" role="alert">
            {filesError}
          </div>

        ) : filteredFiles.length === 0 ? (

          <div className="my-files-empty">

            <div className="my-files-empty-icon">▤</div>

            <h3>
              {files.length === 0
                ? 'Your cloud library is empty'
                : 'No matching files found'}
            </h3>

            <p>
              {files.length === 0
                ? 'Upload your first file to start building your secure cloud library.'
                : 'Try another search term or change the file type filter.'}
            </p>

          </div>

        ) : (

          filteredFiles.map((file) => (

            <article
              className="my-files-row"
              key={file.id}
            >

              {/* FILE INFORMATION */}

              <div className="my-files-file-info">

                <div className="my-files-file-icon">
                  {getFileMark(file)}
                </div>

                <div>

                  <div
                    className="my-files-file-name"
                    title={file.originalName}
                  >
                    {file.originalName}
                  </div>

                  <div className="my-files-file-type">
                    {getFileType(file)}
                  </div>

                </div>
              </div>

              {/* FILE SIZE */}

              <div className="my-files-file-meta">
                {formatFileSize(file.size)}
              </div>

              {/* UPLOAD DATE */}

              <div className="my-files-file-meta">
                {formatFileDate(file.uploadedAt)}
              </div>

              {/* STATUS AND DOWNLOAD */}

              <div className="my-files-row-actions">

                <span className="my-files-status">
                  Registered
                </span>

                <button
                  type="button"
                  className="my-files-button"
                  onClick={() => handleDownload(file.id)}
                  disabled={downloadingFileId !== null}
                >
                  {downloadingFileId === file.id
                    ? 'Preparing...'
                    : '↓ Download'}
                </button>

              </div>

            </article>

          ))
        )}

      </section>

      {/* FILE COUNT */}

      <p className="my-files-subtitle">
        Showing {filteredFiles.length} of {files.length} registered files
      </p>

    </section>
  );
}
