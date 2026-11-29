
import multer from 'multer';

// Keep uploaded files in memory temporarily.
// The backend will process and send them to Supabase Storage.
const storage = multer.memoryStorage();

export const upload = multer({
  storage,

  limits: {
    fileSize: 20 * 1024 * 1024, // 20 MB maximum
  },
});
