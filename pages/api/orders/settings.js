// PATH: pages/api/orders/settings.js

import pool from '../../../lib/db';
import { requireAuth } from '../../../lib/auth';

async function handler(req, res) {
  if (req.method === 'GET') {
    try {
      const [rows] = await pool.query('SELECT key_name, value FROM settings WHERE key_name IN ("tax_rate","currency","restaurant_name")');
      const settings = rows.reduce((acc, r) => { acc[r.key_name] = r.value; return acc; }, {});
      return res.status(200).json(settings);
    } catch (err) {
      return res.status(500).json({ message: 'Server error' });
    }
  }
  return res.status(405).end();
}

export default requireAuth(handler);
