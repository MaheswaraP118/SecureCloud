
import { supabase } from './supabase';

// ------------------------------------------
// Backend API configuration
// ------------------------------------------

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000';

// ------------------------------------------
// Backend response types
// ------------------------------------------

export interface UserFile {
  id: string;
  originalName: string;
  uploadedAt: string;
  size: number;
  mimeType: string;
  sha256Hash: string | null;
  storagePath: string | null;
}

interface FilesResponse {
  success: boolean;
  count: number;
  files: UserFile[];
  message?: string;
}

interface DownloadResponse {
  success: boolean;
  message: string;
  downloadUrl: string;
  expiresIn: number;
  file: {
    id: string;
    originalName: string;
    mimeType: string;
  };
  error?: string;
}

// ------------------------------------------
// Get the current user's access token
// ------------------------------------------

async function getAccessToken(): Promise<string> {
  const {
    data: { session },
    error,
  } = await supabase.auth.getSession();

  if (error) {
    throw new Error(error.message);
  }

  if (!session) {
    throw new Error('Please log in before accessing this API.');
  }

  return session.access_token;
}

// ------------------------------------------
// Verify backend authentication
// ------------------------------------------

export async function verifyBackendAuthentication() {
  const accessToken = await getAccessToken();

  const response = await fetch(`${API_URL}/api/auth/me`, {
    method: 'GET',
    headers: {
      Authorization: `Bearer ${accessToken}`,
      'Content-Type': 'application/json',
    },
  });

  const result = await response.json();

  if (!response.ok) {
    throw new Error(result.message || 'Authentication failed.');
  }

  return result;
}

// ------------------------------------------
// Retrieve the logged-in user's files
// ------------------------------------------

export async function getUserFiles(): Promise<UserFile[]> {
  const accessToken = await getAccessToken();

  const response = await fetch(`${API_URL}/api/files`, {
    method: 'GET',
    headers: {
      Authorization: `Bearer ${accessToken}`,
      'Content-Type': 'application/json',
    },
  });

  const result: FilesResponse = await response.json();

  if (!response.ok) {
    throw new Error(
      result.message || 'Unable to retrieve your files.'
    );
  }

  return result.files;
}

// ------------------------------------------
// Download a user's file securely
// ------------------------------------------

export async function downloadUserFile(
  fileId: string
): Promise<void> {
  if (!fileId) {
    throw new Error('Invalid file ID.');
  }

  const accessToken = await getAccessToken();

  const response = await fetch(
    `${API_URL}/api/files/${encodeURIComponent(fileId)}/download`,
    {
      method: 'GET',
      headers: {
        Authorization: `Bearer ${accessToken}`,
        'Content-Type': 'application/json',
      },
    }
  );

  const result: DownloadResponse = await response.json();

  if (!response.ok) {
    throw new Error(
      result.message || 'Unable to download this file.'
    );
  }

  if (!result.downloadUrl) {
    throw new Error('Download URL was not received.');
  }

  // Trigger the browser download using the temporary signed URL.
  const link = document.createElement('a');

  link.href = result.downloadUrl;
  link.rel = 'noopener noreferrer';

  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
}
