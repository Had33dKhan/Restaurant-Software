// PATH: pages/api/accounts/categories.js

import pool from '../../../lib/db';
import { requireAuth } from '../../../lib/auth';

async function handler(req, res) {
  if (req.method === 'GET') {
    try {
      const [rows] = await pool.query(`
        SELECT ec.*, COUNT(e.id) as expense_count,
          COALESCE(SUM(CASE WHEN e.status='paid' THEN e.amount ELSE 0 END), 0) as total_spent
        FROM expense_categories ec
        LEFT JOIN expenses e ON e.category_id = ec.id
        WHERE ec.status = 'active'
        GROUP BY ec.id ORDER BY ec.name ASC
      `);
      return res.status(200).json(rows);
    } catch (err) { return res.status(500).json({ message: 'Server error' }); }
  }

  if (req.method === 'POST') {
    const { name, icon, color } = req.body;
    if (!name) return res.status(400).json({ message: 'Category name is required' });
    try {
      const [result] = await pool.query(
        'INSERT INTO expense_categories (name, icon, color) VALUES (?, ?, ?)',
        [name, icon || '💰', color || 'bg-gray-100 text-gray-700']
      );
      return res.status(201).json({ id: result.insertId, name });
    } catch (err) { return res.status(500).json({ message: 'Server error' }); }
  }

  if (req.method === 'DELETE') {
    const { id } = req.query;
    try {
      await pool.query('UPDATE expense_categories SET status="inactive" WHERE id=?', [id]);
      return res.status(200).json({ message: 'Deleted' });
    } catch (err) { return res.status(500).json({ message: 'Server error' }); }
  }

  return res.status(405).end();
}

export default requireAuth(handler);
