// PATH: pages/api/settings/index.js

import pool from '../../../lib/db';
import { requireAuth } from '../../../lib/auth';

async function handler(req, res) {
  if (req.method === 'GET') {
    try {
      const [rows] = await pool.query('SELECT key_name, value FROM settings');
      const settings = rows.reduce((acc, r) => { acc[r.key_name] = r.value; return acc; }, {});
      return res.status(200).json(settings);
    } catch (err) {
      return res.status(500).json({ message: 'Server error' });
    }
  }

  if (req.method === 'POST') {
    const updates = req.body; // { key: value, key: value }
    if (!updates || typeof updates !== 'object') {
      return res.status(400).json({ message: 'Invalid data' });
    }
    try {
      const entries = Object.entries(updates);
      for (const [key, value] of entries) {
        await pool.query(
          'INSERT INTO settings (key_name, value) VALUES (?, ?) ON DUPLICATE KEY UPDATE value = ?',
          [key, value, value]
        );
      }
      return res.status(200).json({ message: 'Settings saved successfully' });
    } catch (err) {
      return res.status(500).json({ message: 'Server error' });
    }
  }

  return res.status(405).end();
}

export default requireAuth(handler);
