
import { adminSupabase } from '../config/adminSupabase.js';

const BUCKET_NAME = 'securecloud-files';

// Upload a new physical file to private Supabase Storage.
export async function uploadBlobToStorage({
  storagePath,
  fileBuffer,
  mimeType,
}) {
  const { data, error } = await adminSupabase.storage
    .from(BUCKET_NAME)
    .upload(storagePath, fileBuffer, {
      contentType: mimeType || 'application/octet-stream',
      upsert: false,
    });

  if (error) {
    throw new Error(`Storage upload failed: ${error.message}`);
  }

  return data;
}

// Remove a physical file when cleanup is necessary.
export async function deleteBlobFromStorage(storagePath) {
  const { data, error } = await adminSupabase.storage
    .from(BUCKET_NAME)
    .remove([storagePath]);

  if (error) {
    throw new Error(`Storage cleanup failed: ${error.message}`);
  }

  return data;
}
