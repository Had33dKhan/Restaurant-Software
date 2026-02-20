import bcrypt from 'bcryptjs';
import pool from '../../../lib/db';
import { requireAuth } from '../../../lib/auth';

async function handler(req, res) {
  const { id } = req.query;

  if (req.method === 'PUT') {
    const { name, email, role, phone, status, password } = req.body;
    try {
      if (password) {
        const hashed = await bcrypt.hash(password, 10);
        await pool.query('UPDATE users SET name=?,email=?,role=?,phone=?,status=?,password=? WHERE id=?',
          [name, email, role, phone, status, hashed, id]);
      } else {
        await pool.query('UPDATE users SET name=?,email=?,role=?,phone=?,status=? WHERE id=?',
          [name, email, role, phone, status, id]);
      }
      return res.status(200).json({ message: 'Updated successfully' });
    } catch (err) {
      return res.status(500).json({ message: 'Server error' });
    }
  }

  if (req.method === 'DELETE') {
    await pool.query('DELETE FROM users WHERE id=?', [id]);
    return res.status(200).json({ message: 'Deleted successfully' });
  }

  return res.status(405).end();
}

export default requireAuth(handler);
