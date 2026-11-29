
import express from 'express';

import { requireAuth } from '../middleware/requireAuth.js';
import { upload } from '../middleware/upload.js';
import { generateFileHash } from '../utils/fileHash.js';

import {
  findExistingBlob,
  registerNewBlob,
  createUserFileRecord,
} from '../services/deduplicationService.js';

import {
  uploadBlobToStorage,
  deleteBlobFromStorage,
} from '../services/storageService.js';

import { adminSupabase } from '../config/adminSupabase.js';

const router = express.Router();

const BUCKET_NAME = 'securecloud-files';
const BUCKET_PATH = 'blobs';
const DOWNLOAD_URL_EXPIRY = 60;

// ------------------------------------------
// Helper: Remove unreferenced blob metadata
// ------------------------------------------

async function deleteUnreferencedBlob(blobId) {
  const { count, error } = await adminSupabase
    .from('user_files')
    .select('id', { count: 'exact', head: true })
    .eq('file_blob_id', blobId);

  if (error) {
    throw new Error(`Ownership check failed: ${error.message}`);
  }

  if (count > 0) {
    return false;
  }

  const { error: deleteError } = await adminSupabase
    .from('file_blobs')
    .delete()
    .eq('id', blobId);

  if (deleteError) {
    throw new Error(`Blob metadata cleanup failed: ${deleteError.message}`);
  }

  return true;
}

// ------------------------------------------
// POST /api/files/upload
// Upload and deduplicate a file
// ------------------------------------------

router.post(
  '/upload',
  requireAuth,
  upload.single('file'),
  async (req, res) => {
    let newlyUploadedPath = null;
    let newlyRegisteredBlobId = null;

    try {
      if (!req.file) {
        return res.status(400).json({
          success: false,
          message: 'Please select a file to upload.',
        });
      }

      const userId = req.user.id;
      const file = req.file;

      // 1. Generate SHA-256 fingerprint.
      const sha256Hash = generateFileHash(file.buffer);

      // 2. Find an existing blob.
      let blob = await findExistingBlob(sha256Hash);
      let duplicate = Boolean(blob);

      // 3. Upload physical content only when necessary.
      if (!blob) {
        const storagePath = `${BUCKET_PATH}/${sha256Hash}`;

        try {
          await uploadBlobToStorage({
            storagePath,
            fileBuffer: file.buffer,
            mimeType: file.mimetype,
          });

          newlyUploadedPath = storagePath;
        } catch (uploadError) {
          // Another request may have registered this hash.
          const existingBlob = await findExistingBlob(sha256Hash);

          if (!existingBlob) {
            throw uploadError;
          }

          blob = existingBlob;
          duplicate = true;
        }

        // 4. Register blob metadata.
        if (newlyUploadedPath) {
          try {
            blob = await registerNewBlob({
              sha256Hash,
              storagePath,
              fileSize: file.size,
              mimeType: file.mimetype,
            });

            newlyRegisteredBlobId = blob.id;
          } catch (registrationError) {
            const existingBlob = await findExistingBlob(sha256Hash);

            if (!existingBlob) {
              throw registrationError;
            }

            blob = existingBlob;
            duplicate = true;

            // Do not remove a potentially shared object.
            newlyUploadedPath = null;
          }
        }
      }

      // 5. Create the user's ownership record.
      const ownership = await createUserFileRecord({
        userId,
        fileBlobId: blob.id,
        originalFilename: file.originalname,
      });

      // Upload completed.
      newlyUploadedPath = null;
      newlyRegisteredBlobId = null;

      return res.status(duplicate ? 200 : 201).json({
        success: true,
        message: 'File uploaded successfully.',
        duplicate,
        file: {
          id: ownership.id,
          originalName: file.originalname,
          size: file.size,
          mimeType: file.mimetype,
          sha256Hash,
        },
      });

    } catch (error) {
      console.error('File upload failed:', error.message);

      // Attempt cleanup of newly registered metadata.
      if (newlyRegisteredBlobId) {
        try {
          const metadataDeleted = await deleteUnreferencedBlob(
            newlyRegisteredBlobId
          );

          if (metadataDeleted && newlyUploadedPath) {
            await deleteBlobFromStorage(newlyUploadedPath);
            newlyUploadedPath = null;
          }
        } catch (cleanupError) {
          console.error('Metadata cleanup failed:', cleanupError.message);
        }
      }

      // Attempt cleanup if storage upload succeeded
      // but metadata registration did not.
      if (newlyUploadedPath && !newlyRegisteredBlobId) {
        try {
          const sha256Hash = newlyUploadedPath.split('/').pop();
          const existingBlob = await findExistingBlob(sha256Hash);

          if (!existingBlob) {
            await deleteBlobFromStorage(newlyUploadedPath);
          }
        } catch (cleanupError) {
          console.error('Storage cleanup failed:', cleanupError.message);
        }
      }

      return res.status(500).json({
        success: false,
        message: 'File upload could not be completed.',
      });
    }
  }
);

// ------------------------------------------
// GET /api/files
// List files belonging to logged-in user
// ------------------------------------------

router.get('/', requireAuth, async (req, res) => {
  try {
    const userId = req.user.id;

    const { data, error } = await adminSupabase
      .from('user_files')
      .select(`
        id,
        original_filename,
        uploaded_at,
        file_blobs (
          id,
          sha256_hash,
          file_size,
          mime_type,
          storage_path
        )
      `)
      .eq('user_id', userId)
      .order('uploaded_at', { ascending: false });

    if (error) {
      throw error;
    }

    const files = (data || []).map((record) => {
      const blob = record.file_blobs;

      return {
        id: record.id,
        originalName: record.original_filename,
        uploadedAt: record.uploaded_at,
        size: blob?.file_size ?? 0,
        mimeType: blob?.mime_type ?? 'application/octet-stream',
        sha256Hash: blob?.sha256_hash ?? null,
        storagePath: blob?.storage_path ?? null,
      };
    });

    return res.status(200).json({
      success: true,
      count: files.length,
      files,
    });

  } catch (error) {
    console.error('File listing failed:', error.message);

    return res.status(500).json({
      success: false,
      message: 'Unable to retrieve your files.',
    });
  }
});

// ------------------------------------------
// GET /api/files/:fileId/download
// Secure file download
// ------------------------------------------

router.get('/:fileId/download', requireAuth, async (req, res) => {
  try {
    const userId = req.user.id;
    const { fileId } = req.params;

    // 1. Verify that this file belongs to the logged-in user.
    const { data: fileRecord, error: fileError } = await adminSupabase
      .from('user_files')
      .select(`
        id,
        original_filename,
        file_blobs (
          storage_path,
          mime_type
        )
      `)
      .eq('id', fileId)
      .eq('user_id', userId)
      .maybeSingle();

    if (fileError) {
      throw fileError;
    }

    if (!fileRecord || !fileRecord.file_blobs) {
      return res.status(404).json({
        success: false,
        message: 'File not found or access denied.',
      });
    }

    const blob = fileRecord.file_blobs;

    // 2. Generate a short-lived signed download URL.
    const { data, error: signedUrlError } = await adminSupabase
      .storage
      .from(BUCKET_NAME)
      .createSignedUrl(
        blob.storage_path,
        DOWNLOAD_URL_EXPIRY,
        {
          download: fileRecord.original_filename,
        }
      );

    if (signedUrlError) {
      throw signedUrlError;
    }

    if (!data?.signedUrl) {
      throw new Error('Unable to generate download URL.');
    }

    // 3. Return the temporary download URL.
    return res.status(200).json({
      success: true,
      message: 'Download link generated successfully.',
      downloadUrl: data.signedUrl,
      expiresIn: DOWNLOAD_URL_EXPIRY,
      file: {
        id: fileRecord.id,
        originalName: fileRecord.original_filename,
        mimeType: blob.mime_type,
      },
    });

  } catch (error) {
    console.error('File download failed:', error.message);

    return res.status(500).json({
      success: false,
      message: 'Unable to download this file.',
    });
  }
});

export default router;
