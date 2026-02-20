// PATH: pages/api/tables/index.js

import pool from '../../../lib/db';
import { requireAuth } from '../../../lib/auth';

async function handler(req, res) {
  if (req.method === 'GET') {
    try {
      const [rows] = await pool.query('SELECT * FROM restaurant_tables ORDER BY table_number ASC');
      return res.status(200).json(rows);
    } catch (err) {
      return res.status(500).json({ message: 'Server error' });
    }
  }

  if (req.method === 'POST') {
    const { table_number, capacity, section } = req.body;
    if (!table_number) return res.status(400).json({ message: 'Table number is required' });
    try {
      const [check] = await pool.query('SELECT id FROM restaurant_tables WHERE table_number = ?', [table_number]);
      if (check.length > 0) return res.status(400).json({ message: 'Table number already exists' });

      const [result] = await pool.query(
        'INSERT INTO restaurant_tables (table_number, capacity, section) VALUES (?, ?, ?)',
        [table_number, capacity || 4, section || 'indoor']
      );
      return res.status(201).json({ id: result.insertId, table_number, capacity, section, status: 'available' });
    } catch (err) {
      return res.status(500).json({ message: 'Server error' });
    }
  }

  return res.status(405).end();
}

export default requireAuth(handler);
