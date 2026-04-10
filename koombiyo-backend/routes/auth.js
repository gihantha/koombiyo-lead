import express from 'express';
import jwt from 'jsonwebtoken';
import dotenv from 'dotenv';
dotenv.config();

const router = express.Router();

router.post('/login', (req, res) => {
  const { username, password } = req.body;
  
  if (
    username === process.env.ADMIN_USER &&
    password === process.env.ADMIN_PASS
  ) {
    const user = { id: 1, username, role: 'admin' };
    const token = jwt.sign(user, process.env.JWT_SECRET, {
      expiresIn: process.env.JWT_EXPIRES || '8h',
    });
    return res.json({ token, user });
  }
  
  res.status(401).json({ error: 'Invalid credentials' });
});

export default router;