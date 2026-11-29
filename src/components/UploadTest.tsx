import { useRef, useState } from 'react';
import { supabase } from '../lib/supabase';
import './UploadTest.css';

// Uses the deployed backend URL in production and localhost during local development.
const API_URL = (
  import.meta.env.VITE_API_URL || 'http://localhost:5000'
).replace(/\/$/, '');

interface UploadTestProps {
  onUploadComplete?: () => void;
}

interface UploadResponse {
  success: boolean;
  message: string;
  duplicate: boolean;
  file: {
    id: string;
    originalName: string;
    size: number;
    mimeType: string;
    sha256Hash: string;
  };
}

function formatFileSize(bytes: number): string {
  if (bytes < 1024) return `${bytes} Bytes`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  if (bytes < 1024 * 1024 * 1024)
    return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;

  return `${(bytes / (1024 * 1024 * 1024)).toFixed(1)} GB`;
}

function getFileExtension(name: string): string {
  return name.includes('.')
    ? name.split('.').pop()?.toUpperCase() || 'FILE'
    : 'FILE';
}

export default function UploadTest({
  onUploadComplete,
}: UploadTestProps) {
  const [file, setFile] = useState<File | null>(null);
  const [message, setMessage] = useState('');
  const [hash, setHash] = useState('');
  const [duplicate, setDuplicate] = useState<boolean | null>(null);
  const [loading, setLoading] = useState(false);
  const [dragActive, setDragActive] = useState(false);
  const [progress, setProgress] = useState(0);
  const [showHash, setShowHash] = useState(false);
  const [messageType, setMessageType] = useState<
    'success' | 'error' | ''
  >('');

  const inputRef = useRef<HTMLInputElement>(null);

  const resetResult = () => {
    setMessage('');
    setHash('');
    setDuplicate(null);
    setProgress(0);
    setMessageType('');
    setShowHash(false);
  };

  const selectFile = (selectedFile?: File) => {
    if (!selectedFile || loading) return;

    setFile(selectedFile);
    resetResult();
  };

  const handleUpload = async () => {
    if (!file || loading) return;

    setLoading(true);
    resetResult();

    try {
      const {
        data: { session },
        error,
      } = await supabase.auth.getSession();

      if (error || !session) {
        throw new Error('Your session has expired. Please log in again.');
      }

      const formData = new FormData();
      formData.append('file', file);

      const result = await new Promise<UploadResponse>(
        (resolve, reject) => {
          const xhr = new XMLHttpRequest();

          xhr.open('POST', `${API_URL}/api/files/upload`);

          xhr.setRequestHeader(
            'Authorization',
            `Bearer ${session.access_token}`
          );

          xhr.upload.onprogress = (event) => {
            if (event.lengthComputable) {
              setProgress(
                Math.round((event.loaded / event.total) * 100)
              );
            }
          };

          xhr.onload = () => {
            let response: UploadResponse;

            try {
              response = JSON.parse(xhr.responseText);
            } catch {
              reject(new Error('The server returned an invalid response.'));
              return;
            }

            if (xhr.status < 200 || xhr.status >= 300 || !response.success) {
              reject(new Error(response.message || 'Upload failed.'));
              return;
            }

            resolve(response);
          };

          xhr.onerror = () => {
            reject(
              new Error('Unable to connect to the SecureCloud server.')
            );
          };

          xhr.onabort = () => {
            reject(new Error('Upload was interrupted.'));
          };

          xhr.send(formData);
        }
      );

      setProgress(100);
      setDuplicate(result.duplicate);
      setHash(result.file.sha256Hash);
      setMessage(
        result.duplicate
          ? `Duplicate detected. Existing physical storage was reused for ${result.file.originalName}.`
          : `${result.file.originalName} was successfully stored in SecureCloud.`
      );
      setMessageType('success');
      setFile(null);

      if (inputRef.current) {
        inputRef.current.value = '';
      }

      onUploadComplete?.();
    } catch (error) {
      setMessage(
        error instanceof Error ? error.message : 'Upload failed.'
      );
      setMessageType('error');
    } finally {
      setLoading(false);
    }
  };

  const handleDrop = (event: React.DragEvent<HTMLDivElement>) => {
    event.preventDefault();
    setDragActive(false);

    if (loading) return;

    const droppedFile = event.dataTransfer.files?.[0];
    selectFile(droppedFile);
  };

  return (
    <section className="upload-shell">
      <div className="upload-topline">
        <div>
          <span className="upload-eyebrow">SECURE FILE TRANSFER</span>
          <h2 className="upload-title">Add to your collection</h2>
          <p className="upload-description">
            Store your files securely. Every upload is checked for
            existing content.
          </p>
        </div>

        <div className="upload-security-icon" aria-hidden="true">
          <svg viewBox="0 0 24 24" fill="none">
            <path
              d="M12 3L19 6V11.5C19 16 16 19.5 12 21C8 19.5 5 16 5 11.5V6L12 3Z"
              stroke="currentColor"
              strokeWidth="1.5"
            />
            <path
              d="M9 12L11 14L15 10"
              stroke="currentColor"
              strokeWidth="1.5"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </svg>
        </div>
      </div>

      <div
        className={`upload-dropzone ${dragActive ? 'is-dragging' : ''} ${
          file ? 'has-file' : ''
        } ${loading ? 'is-uploading' : ''}`}
        onDragEnter={(event) => {
          event.preventDefault();
          if (!loading) setDragActive(true);
        }}
        onDragOver={(event) => event.preventDefault()}
        onDragLeave={(event) => {
          event.preventDefault();
          if (!event.currentTarget.contains(event.relatedTarget as Node)) {
            setDragActive(false);
          }
        }}
        onDrop={handleDrop}
      >
        <input
          ref={inputRef}
          className="upload-hidden-input"
          type="file"
          disabled={loading}
          onChange={(event) => {
            selectFile(event.target.files?.[0]);
          }}
        />

        <div className="upload-cloud-icon" aria-hidden="true">
          <svg viewBox="0 0 48 48" fill="none">
            <path
              d="M15 32H12C7.58 32 4 28.42 4 24C4 19.8 7.24 16.36 11.35 16.04C13.08 9.7 18.08 6 24 6C31.18 6 36.94 11.62 37.16 18.74C41.1 19.36 44 22.78 44 26.8C44 31.22 40.42 34.8 36 34.8H33"
              stroke="currentColor"
              strokeWidth="1.7"
              strokeLinecap="round"
            />
            <path
              d="M24 42V22M17 29L24 22L31 29"
              stroke="currentColor"
              strokeWidth="1.7"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </svg>
        </div>

        {file ? (
          <>
            <span className="upload-dropzone-label">READY TO UPLOAD</span>
            <h3 className="upload-dropzone-title">{file.name}</h3>
            <p className="upload-dropzone-hint">
              {formatFileSize(file.size)} · {getFileExtension(file.name)}
            </p>
            <button
              type="button"
              className="upload-change-button"
              disabled={loading}
              onClick={() => inputRef.current?.click()}
            >
              Choose a different file
            </button>
          </>
        ) : (
          <>
            <span className="upload-dropzone-label">YOUR PRIVATE STORAGE</span>
            <h3 className="upload-dropzone-title">
              {dragActive ? 'Drop your file here' : 'Bring your files in'}
            </h3>
            <p className="upload-dropzone-hint">
              Drag and drop a file here, or browse your device
            </p>

            <button
              type="button"
              className="upload-browse-button"
              disabled={loading}
              onClick={() => inputRef.current?.click()}
            >
              Browse files
              <span aria-hidden="true">↗</span>
            </button>
          </>
        )}

        <span className="upload-private-note">
          <span className="upload-private-dot" />
          PRIVATE STORAGE · SECURE TRANSFER
        </span>
      </div>

      {file && (
        <div className="upload-selected-file">
          <div className="upload-file-symbol">
            {getFileExtension(file.name).slice(0, 4)}
          </div>

          <div className="upload-file-details">
            <strong>{file.name}</strong>
            <span>{formatFileSize(file.size)} · Ready for transfer</span>
          </div>

          {!loading && (
            <button
              type="button"
              className="upload-remove-button"
              aria-label="Remove selected file"
              onClick={() => {
                setFile(null);
                resetResult();
                if (inputRef.current) inputRef.current.value = '';
              }}
            >
              ×
            </button>
          )}
        </div>
      )}

      {loading && (
        <div className="upload-progress">
          <div className="upload-progress-heading">
            <span>Transferring securely</span>
            <strong>{progress}%</strong>
          </div>
          <div
            className="upload-progress-track"
            role="progressbar"
            aria-valuenow={progress}
            aria-valuemin={0}
            aria-valuemax={100}
          >
            <div
              className="upload-progress-fill"
              style={{ width: `${progress}%` }}
            />
          </div>
          <p>Your file is being processed by SecureCloud.</p>
        </div>
      )}

      <div className="upload-actions">
        <div className="upload-action-note">
          <span className="upload-action-lock">◆</span>
          Files are fingerprinted using SHA-256.
        </div>

        <button
          type="button"
          className="upload-submit-button"
          onClick={handleUpload}
          disabled={!file || loading}
        >
          {loading ? 'Uploading...' : 'Upload to SecureCloud'}
          <span aria-hidden="true">↗</span>
        </button>
      </div>

      {message && (
        <div
          className={`upload-result ${messageType}`}
          role={messageType === 'error' ? 'alert' : 'status'}
        >
          <span className="upload-result-icon">
            {messageType === 'success' ? '✓' : '!'}
          </span>

          <div className="upload-result-content">
            <strong>
              {messageType === 'success'
                ? duplicate
                  ? 'Existing content recognised'
                  : 'Upload complete'
                : 'Upload unsuccessful'}
            </strong>
            <p>{message}</p>
          </div>
        </div>
      )}

      {duplicate !== null && messageType === 'success' && (
        <div className="upload-dedup-result">
          <div>
            <span className="upload-eyebrow">DEDUPLICATION RESULT</span>
            <strong>
              {duplicate
                ? 'Existing physical file reused'
                : 'New physical file stored'}
            </strong>
          </div>

          <span className="upload-dedup-status">
            {duplicate ? 'REUSED' : 'NEW STORAGE'}
          </span>
        </div>
      )}

      {hash && (
        <div className="upload-hash-section">
          <button
            type="button"
            className="upload-hash-toggle"
            onClick={() => setShowHash((previous) => !previous)}
            aria-expanded={showHash}
          >
            <span>SHA-256 fingerprint</span>
            <span>{showHash ? '−' : '+'}</span>
          </button>

          {showHash && (
            <code className="upload-hash-value">{hash}</code>
          )}
        </div>
      )}
    </section>
  );
}
