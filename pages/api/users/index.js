import bcrypt from 'bcryptjs';
import pool from '../../../lib/db';
import { requireAuth } from '../../../lib/auth';

async function handler(req, res) {
  if (req.method === 'GET') {
    const [rows] = await pool.query('SELECT id,name,email,role,phone,status,created_at FROM users ORDER BY created_at DESC');
    return res.status(200).json(rows);
  }

  if (req.method === 'POST') {
    const { name, email, password, role, phone } = req.body;
    if (!name || !email || !password) return res.status(400).json({ message: 'Required fields missing' });
    try {
      const hashed = await bcrypt.hash(password, 10);
      const [result] = await pool.query(
        'INSERT INTO users (name,email,password,role,phone) VALUES (?,?,?,?,?)',
        [name, email, hashed, role || 'waiter', phone || null]
      );
      return res.status(201).json({ id: result.insertId, name, email, role, phone });
    } catch (err) {
      if (err.code === 'ER_DUP_ENTRY') return res.status(400).json({ message: 'Email already exists' });
      return res.status(500).json({ message: 'Server error' });
    }
  }
  return res.status(405).end();
}

export default requireAuth(handler);
