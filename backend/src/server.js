import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import { fileURLToPath } from 'url';
import path from 'path';
import connectDB from './config/db.js';
import authRoutes from './routes/auth.js';
import routineRoutes from './routes/routines.js';
import journalRoutes from './routes/journal.js';

// Load environment variables relative to this backend directory, not the shell's cwd.
const backendDirectory = path.dirname(fileURLToPath(import.meta.url));
dotenv.config({ path: path.resolve(backendDirectory, '../.env') });

const app = express();
const PORT = process.env.PORT || 5000;

// Allow requests from our Vite React frontend development server
const allowedOrigins = [
  process.env.CLIENT_URL || 'http://localhost:5173',
  'http://127.0.0.1:5173',
  'http://localhost:5174',
  'http://localhost:5175',
];

app.use(
  cors({
    origin: (origin, callback) => {
      if (!origin || allowedOrigins.includes(origin)) {
        callback(null, true);
        return;
      }
      callback(new Error(`Origin ${origin} is not allowed by CORS.`));
    },
    credentials: true,
  })
);

// Built-in Express middleware to parse incoming JSON request bodies (req.body)
app.use(express.json());

// Mount feature routers
app.use('/api/auth', authRoutes);
app.use('/api/routines', routineRoutes);
app.use('/api/journal', journalRoutes);

// Basic test route to confirm the Express server is alive
app.get('/', (req, res) => {
  res.status(200).json({
    success: true,
    message: 'DailyMe backend server is running!',
  });
});

// Health check route
app.get('/api/health', (req, res) => {
  res.status(200).json({
    status: 'OK',
    service: 'DailyMe API',
    timestamp: new Date().toISOString(),
  });
});

// Connect to MongoDB first, then start listening for HTTP requests
const startServer = async () => {
  await connectDB();
  app.listen(PORT, () => {
    console.log(`DailyMe server running on http://localhost:${PORT}`);
  });
};

startServer();
