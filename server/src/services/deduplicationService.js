
import { adminSupabase } from '../config/adminSupabase.js';

// ------------------------------------------
// 1. Find an existing physical file by SHA-256
// ------------------------------------------

export async function findExistingBlob(sha256Hash) {
  const { data, error } = await adminSupabase
    .from('file_blobs')
    .select(
      'id, sha256_hash, storage_path, file_size, mime_type'
    )
    .eq('sha256_hash', sha256Hash)
    .maybeSingle();

  if (error) {
    throw new Error(
      `Unable to check existing file: ${error.message}`
    );
  }

  return data;
}

// ------------------------------------------
// 2. Register a new physical file's metadata
// ------------------------------------------

export async function registerNewBlob({
  sha256Hash,
  storagePath,
  fileSize,
  mimeType,
}) {
  const { data, error } = await adminSupabase
    .from('file_blobs')
    .insert({
      sha256_hash: sha256Hash,
      storage_path: storagePath,
      file_size: fileSize,
      mime_type: mimeType,
    })
    .select()
    .single();

  if (error) {
    throw new Error(
      `Unable to register file metadata: ${error.message}`
    );
  }

  return data;
}

// ------------------------------------------
// 3. Create or reuse an individual ownership record
// ------------------------------------------

export async function createUserFileRecord({
  userId,
  fileBlobId,
  originalFilename,
}) {
  // Check whether the ownership record already exists.
  const { data: existingRecord, error: lookupError } =
    await adminSupabase
      .from('user_files')
      .select('*')
      .eq('user_id', userId)
      .eq('file_blob_id', fileBlobId)
      .eq('original_filename', originalFilename)
      .maybeSingle();

  if (lookupError) {
    throw new Error(
      `Unable to check ownership record: ${lookupError.message}`
    );
  }

  // Reuse an existing ownership record.
  if (existingRecord) {
    return existingRecord;
  }

  // Create a new ownership record.
  const { data, error } = await adminSupabase
    .from('user_files')
    .insert({
      user_id: userId,
      file_blob_id: fileBlobId,
      original_filename: originalFilename,
    })
    .select()
    .single();

  if (error) {
    // Handle a simultaneous request creating the same record.
    if (error.code === '23505') {
      const { data: duplicateRecord, error: retryError } =
        await adminSupabase
          .from('user_files')
          .select('*')
          .eq('user_id', userId)
          .eq('file_blob_id', fileBlobId)
          .eq('original_filename', originalFilename)
          .maybeSingle();

      if (!retryError && duplicateRecord) {
        return duplicateRecord;
      }
    }

    throw new Error(
      `Unable to create ownership record: ${error.message}`
    );
  }

  return data;
}
