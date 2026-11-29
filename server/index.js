
import 'dotenv/config';
import express from 'express';
import cors from 'cors';

import { requireAuth } from './src/middleware/requireAuth.js';
import fileRoutes from './src/routes/fileRoutes.js';

const app = express();

// ------------------------------------
// 1. Application middleware
// ------------------------------------

app.use(
  cors({
    origin: process.env.CLIENT_URL || 'http://localhost:5173',
    methods: ['GET', 'POST', 'PUT', 'DELETE'],
    allowedHeaders: ['Content-Type', 'Authorization'],
  })
);

app.use(express.json());

// ------------------------------------
// 2. File routes
// ------------------------------------

app.use('/api/files', fileRoutes);

// ------------------------------------
// 3. Backend health check
// ------------------------------------

app.get('/api/health', (req, res) => {
  res.status(200).json({
    success: true,
    message: 'SecureCloud backend is running!',
  });
});

// ------------------------------------
// 4. Authenticated user verification
// ------------------------------------

app.get('/api/auth/me', requireAuth, (req, res) => {
  res.status(200).json({
    success: true,
    message: 'Authentication successful!',
    user: {
      id: req.user.id,
      email: req.user.email,
    },
  });
});

// ------------------------------------
// 5. Unknown API routes
// ------------------------------------

app.use('/api', (req, res) => {
  res.status(404).json({
    success: false,
    message: 'API endpoint not found.',
  });
});

// ------------------------------------
// 6. Global error handler
// ------------------------------------

app.use((err, req, res, next) => {
  console.error('Backend error:', err.message);

  res.status(500).json({
    success: false,
    message: 'Internal server error.',
  });
});

// ------------------------------------
// 7. Start backend server
// ------------------------------------

const PORT = process.env.PORT || 5000;

app.listen(PORT, () => {
  console.log(
    `SecureCloud backend running at http://localhost:${PORT}`
  );
});
