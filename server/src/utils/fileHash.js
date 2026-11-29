
import { createHash } from 'crypto';

// Generate a SHA-256 fingerprint from file contents.
export function generateFileHash(fileBuffer) {
  if (!Buffer.isBuffer(fileBuffer)) {
    throw new Error('A valid file buffer is required.');
  }

  return createHash('sha256')
    .update(fileBuffer)
    .digest('hex');
}
