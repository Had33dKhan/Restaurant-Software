// PATH: pages/api/menu/index.js

import pool from '../../../lib/db';
import { requireAuth } from '../../../lib/auth';

async function handler(req, res) {
  if (req.method === 'GET') {
    try {
      const { category_id, status } = req.query;
      let query = `
        SELECT m.*, c.name as category_name 
        FROM menu_items m 
        LEFT JOIN categories c ON c.id = m.category_id
        WHERE 1=1
      `;
      const params = [];
      if (category_id) { query += ' AND m.category_id = ?'; params.push(category_id); }
      if (status)      { query += ' AND m.status = ?';      params.push(status); }
      query += ' ORDER BY c.name ASC, m.name ASC';

      const [rows] = await pool.query(query, params);
      return res.status(200).json(rows);
    } catch (err) {
      return res.status(500).json({ message: 'Server error' });
    }
  }

  if (req.method === 'POST') {
    const { category_id, name, description, price, item_type } = req.body;
    if (!name || !price) return res.status(400).json({ message: 'Name and price are required' });
    try {
      const [result] = await pool.query(
        'INSERT INTO menu_items (category_id, name, description, price, item_type) VALUES (?, ?, ?, ?, ?)',
        [category_id || null, name, description || null, price, item_type || 'veg']
      );
      return res.status(201).json({ id: result.insertId, name, price });
    } catch (err) {
      return res.status(500).json({ message: 'Server error' });
    }
  }

  return res.status(405).end();
}

export default requireAuth(handler);
