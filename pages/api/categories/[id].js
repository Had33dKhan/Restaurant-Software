// PATH: pages/api/categories/[id].js

import pool from '../../../lib/db';
import { requireAuth } from '../../../lib/auth';

async function handler(req, res) {
  const { id } = req.query;

  if (req.method === 'PUT') {
    const { name, description, status } = req.body;
    if (!name) return res.status(400).json({ message: 'Category name is required' });
    try {
      await pool.query(
        'UPDATE categories SET name=?, description=?, status=? WHERE id=?',
        [name, description || null, status || 'active', id]
      );
      return res.status(200).json({ message: 'Updated successfully' });
    } catch (err) {
      return res.status(500).json({ message: 'Server error' });
    }
  }

  if (req.method === 'DELETE') {
    try {
      const [items] = await pool.query('SELECT id FROM menu_items WHERE category_id=?', [id]);
      if (items.length > 0) {
        return res.status(400).json({ message: `Cannot delete — ${items.length} menu item(s) use this category` });
      }
      await pool.query('DELETE FROM categories WHERE id=?', [id]);
      return res.status(200).json({ message: 'Deleted successfully' });
    } catch (err) {
      return res.status(500).json({ message: 'Server error' });
    }
  }

  return res.status(405).end();
}

export default requireAuth(handler);
