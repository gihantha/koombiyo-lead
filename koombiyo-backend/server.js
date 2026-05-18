import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import authRoutes from './routes/auth.js';
import sellersRoutes from './routes/sellers.js';
import scraperRoutes from './routes/scraper.js';
import pool from './database/db.js';

// Load env vars
dotenv.config();

const app = express();

app.use(cors({
  origin: process.env.FRONTEND_URL || 'http://localhost:3000',
  credentials: true
}));
app.use(express.json());

// Health check
app.get('/health', (req, res) => {
  res.json({ status: 'ok', service: 'Koombiyo Lead Finder' });
});

// API routes
app.use('/api/auth', authRoutes);
app.use('/api/sellers', sellersRoutes);
app.use('/api/scraper', scraperRoutes);  // Add this line

// Start server after DB connection test
(async () => {
  try {
    await pool.query('SELECT 1');
    console.log('✅ MySQL connected');
    app.listen(process.env.PORT || 5000, () => {
      console.log(`🚀 Koombiyo API running on http://localhost:${process.env.PORT || 5000}`);
    });
  } catch (err) {
    console.error('❌ MySQL connection failed:', err.message);
    process.exit(1);
  }
})();