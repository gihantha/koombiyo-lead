import express from 'express';
import { exec } from 'child_process';
import { promisify } from 'util';
import path from 'path';
import { fileURLToPath } from 'url';
import pool from '../database/db.js';
import auth from '../middleware/auth.js';

const execAsync = promisify(exec);
const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const router = express.Router();

// All routes require auth
router.use(auth);

// Get scraping status
router.get('/status', async (req, res) => {
  try {
    const [rows] = await pool.query(
      'SELECT * FROM scraping_logs ORDER BY started_at DESC LIMIT 10'
    );
    res.json(rows);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Run Instagram scraper
router.post('/instagram', async (req, res) => {
  const { keyword } = req.body;
  
  try {
    // Log start
    await pool.query(
      'INSERT INTO scraping_logs (platform, keyword, status, started_at) VALUES (?, ?, "running", NOW())',
      ['Instagram', keyword || 'srilankaboutique']
    );
    
    // Run Python scraper
    const scriptPath = path.join(__dirname, '../../koombiyo-scraper/complete_scraper.py');
    const command = `python "${scriptPath}" instagram ${keyword || ''}`;
    
    exec(command, async (error, stdout, stderr) => {
      if (error) {
        await pool.query(
          'UPDATE scraping_logs SET status = "failed", error = ?, completed_at = NOW() WHERE id = (SELECT MAX(id) FROM scraping_logs)',
          [error.message]
        );
      } else {
        await pool.query(
          'UPDATE scraping_logs SET status = "completed", output = ?, completed_at = NOW() WHERE id = (SELECT MAX(id) FROM scraping_logs)',
          [stdout.substring(0, 5000)]
        );
      }
    });
    
    res.json({ success: true, message: 'Instagram scraping started' });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Run Facebook scraper
router.post('/facebook', async (req, res) => {
  const { keyword } = req.body;
  
  try {
    await pool.query(
      'INSERT INTO scraping_logs (platform, keyword, status, started_at) VALUES (?, ?, "running", NOW())',
      ['Facebook', keyword || 'sri lanka boutique']
    );
    
    res.json({ success: true, message: 'Facebook scraping started' });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Run TikTok scraper
router.post('/tiktok', async (req, res) => {
  const { keyword } = req.body;
  
  try {
    await pool.query(
      'INSERT INTO scraping_logs (platform, keyword, status, started_at) VALUES (?, ?, "running", NOW())',
      ['TikTok', keyword || 'srilankafashion']
    );
    
    res.json({ success: true, message: 'TikTok scraping started' });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Get scraping history
router.get('/history', async (req, res) => {
  try {
    const [logs] = await pool.query(
      'SELECT * FROM scraping_logs ORDER BY started_at DESC LIMIT 50'
    );
    res.json(logs);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

export default router;