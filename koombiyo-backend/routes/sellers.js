import express from 'express';
import pool from '../database/db.js';
import auth from '../middleware/auth.js';
import { detectKeywords, calculateScore } from '../utils/scoring.js';

const router = express.Router();

// All routes require auth
router.use(auth);

// GET /sellers (list, filter, sort, paginate)
router.get('/', async (req, res) => {
  try {
    const {
      platform,
      minScore,
      status,
      search,
      sortBy = 'created_at',
      sortDir = 'desc',
      page = 1,
      limit = 100,
    } = req.query;
    
    let where = [];
    let params = [];
    
    if (platform && platform !== 'All') { 
      where.push('platform = ?'); 
      params.push(platform);
    }
    if (minScore !== undefined && minScore !== 'all') { 
      if (minScore === 'hot') {
        where.push('score >= 4');
      } else if (minScore === 'cold') {
        where.push('score < 4');
      } else {
        where.push('score >= ?');
        params.push(Number(minScore));
      }
    }
    if (status && status !== 'All') { 
      where.push('status = ?'); 
      params.push(status);
    }
    if (search) { 
      where.push('(name LIKE ? OR contact_info LIKE ?)'); 
      params.push(`%${search}%`, `%${search}%`);
    }
    
    const whereSql = where.length ? 'WHERE ' + where.join(' AND ') : '';
    const offset = (Number(page) - 1) * Number(limit);
    
    const validSortColumns = ['created_at', 'followers', 'score', 'engagement_rate', 'name'];
    const sortColumn = validSortColumns.includes(sortBy) ? sortBy : 'created_at';
    
    const [rows] = await pool.query(
      `SELECT * FROM sellers ${whereSql} ORDER BY ${sortColumn} ${sortDir === 'asc' ? 'ASC' : 'DESC'} LIMIT ? OFFSET ?`,
      [...params, Number(limit), offset]
    );
    
    const [[{ total }]] = await pool.query(
      `SELECT COUNT(*) as total FROM sellers ${whereSql}`,
      params
    );
    
    res.json({ data: rows, total, page: Number(page), limit: Number(limit) });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: err.message });
  }
});

// GET /sellers/hot
router.get('/hot', async (req, res) => {
  try {
    const [rows] = await pool.query('SELECT * FROM sellers WHERE score >= 4 ORDER BY score DESC');
    res.json({ data: rows, count: rows.length });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// GET /sellers/:id (with posts)
router.get('/:id', async (req, res) => {
  try {
    const [sellers] = await pool.query('SELECT * FROM sellers WHERE id = ?', [req.params.id]);
    if (!sellers.length) {
      return res.status(404).json({ error: 'Not found' });
    }
    
    const [posts] = await pool.query('SELECT * FROM posts WHERE seller_id = ?', [req.params.id]);
    const seller = { 
      ...sellers[0], 
      posts: posts.map(p => ({ 
        ...p, 
        keywords_detected: p.keywords_detected ? JSON.parse(p.keywords_detected) : [] 
      })) 
    };
    res.json(seller);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// POST /sellers (create)
router.post('/', async (req, res) => {
  try {
    const { name, platform, followers, engagementRate, contactInfo, postContent } = req.body;
    
    if (!name || !platform || followers == null || engagementRate == null) {
      return res.status(400).json({ error: 'Missing required fields' });
    }
    
    const keywordsDetected = detectKeywords(postContent || '');
    const score = calculateScore({ 
      followers: Number(followers), 
      engagementRate: Number(engagementRate), 
      keywordsDetected 
    });
    
    const [result] = await pool.query(
      'INSERT INTO sellers (name, platform, followers, engagement_rate, contact_info, score, status) VALUES (?, ?, ?, ?, ?, ?, ?)',
      [name, platform, Number(followers), Number(engagementRate), contactInfo || '', score, 'New']
    );
    
    if (postContent && postContent.trim()) {
      await pool.query(
        'INSERT INTO posts (seller_id, content, keywords_detected) VALUES (?, ?, ?)',
        [result.insertId, postContent, JSON.stringify(keywordsDetected)]
      );
    }
    
    const [rows] = await pool.query('SELECT * FROM sellers WHERE id = ?', [result.insertId]);
    res.status(201).json(rows[0]);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: err.message });
  }
});

// PUT /sellers/:id/status
router.put('/:id/status', async (req, res) => {
  try {
    const { status } = req.body;
    if (!['New', 'Contacted', 'Converted'].includes(status)) {
      return res.status(400).json({ error: 'Invalid status' });
    }
    
    await pool.query('UPDATE sellers SET status = ? WHERE id = ?', [status, req.params.id]);
    const [rows] = await pool.query('SELECT * FROM sellers WHERE id = ?', [req.params.id]);
    res.json(rows[0]);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// PUT /sellers/:id (update details)
router.put('/:id', async (req, res) => {
  try {
    const { name, platform, followers, engagementRate, contactInfo } = req.body;
    
    const [sellers] = await pool.query('SELECT * FROM sellers WHERE id = ?', [req.params.id]);
    if (!sellers.length) {
      return res.status(404).json({ error: 'Not found' });
    }
    
    const seller = sellers[0];
    const newFollowers = followers != null ? Number(followers) : seller.followers;
    const newEngagement = engagementRate != null ? Number(engagementRate) : seller.engagement_rate;
    
    const [posts] = await pool.query('SELECT * FROM posts WHERE seller_id = ?', [req.params.id]);
    const allKeywords = posts.flatMap(p => p.keywords_detected ? JSON.parse(p.keywords_detected) : []);
    
    const score = calculateScore({ 
      followers: newFollowers, 
      engagementRate: newEngagement, 
      keywordsDetected: allKeywords 
    });
    
    await pool.query(
      'UPDATE sellers SET name = ?, platform = ?, followers = ?, engagement_rate = ?, contact_info = ?, score = ? WHERE id = ?',
      [name || seller.name, platform || seller.platform, newFollowers, newEngagement, contactInfo || seller.contact_info, score, req.params.id]
    );
    
    const [rows] = await pool.query('SELECT * FROM sellers WHERE id = ?', [req.params.id]);
    res.json(rows[0]);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// DELETE /sellers/:id
router.delete('/:id', async (req, res) => {
  try {
    await pool.query('DELETE FROM sellers WHERE id = ?', [req.params.id]);
    res.json({ message: 'Seller deleted' });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

export default router;