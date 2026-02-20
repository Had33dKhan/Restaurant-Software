// PATH: pages/api/tables/status.js

import pool from '../../../lib/db';
import { requireAuth } from '../../../lib/auth';

async function handler(req, res) {
  if (req.method !== 'PUT') return res.status(405).end();

  const { id, status } = req.body;
  const allowed = ['available', 'occupied', 'reserved', 'cleaning'];
  if (!allowed.includes(status)) return res.status(400).json({ message: 'Invalid status' });

  try {
    await pool.query('UPDATE restaurant_tables SET status=? WHERE id=?', [status, id]);
    return res.status(200).json({ message: 'Status updated' });
  } catch (err) {
    return res.status(500).json({ message: 'Server error' });
  }
}

export default requireAuth(handler);
