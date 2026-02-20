// PATH: pages/api/categories/index.js

import pool from '../../../lib/db';
import { requireAuth } from '../../../lib/auth';

async function handler(req, res) {
  if (req.method === 'GET') {
    try {
      const [rows] = await pool.query(`
        SELECT c.*, COUNT(m.id) as item_count 
        FROM categories c 
        LEFT JOIN menu_items m ON m.category_id = c.id 
        GROUP BY c.id 
        ORDER BY c.name ASC
      `);
      return res.status(200).json(rows);
    } catch (err) {
      return res.status(500).json({ message: 'Server error' });
    }
  }

  if (req.method === 'POST') {
    const { name, description } = req.body;
    if (!name) return res.status(400).json({ message: 'Category name is required' });
    try {
      const [result] = await pool.query(
        'INSERT INTO categories (name, description) VALUES (?, ?)',
        [name, description || null]
      );
      return res.status(201).json({ id: result.insertId, name, description });
    } catch (err) {
      return res.status(500).json({ message: 'Server error' });
    }
  }

  return res.status(405).end();
}

export default requireAuth(handler);
