// PATH: pages/api/menu/[id].js

import pool from '../../../lib/db';
import { requireAuth } from '../../../lib/auth';

async function handler(req, res) {
  const { id } = req.query;

  if (req.method === 'PUT') {
    const { category_id, name, description, price, item_type, status } = req.body;
    if (!name || !price) return res.status(400).json({ message: 'Name and price are required' });
    try {
      await pool.query(
        'UPDATE menu_items SET category_id=?, name=?, description=?, price=?, item_type=?, status=? WHERE id=?',
        [category_id || null, name, description || null, price, item_type || 'veg', status || 'available', id]
      );
      return res.status(200).json({ message: 'Updated successfully' });
    } catch (err) {
      return res.status(500).json({ message: 'Server error' });
    }
  }

  if (req.method === 'DELETE') {
    try {
      await pool.query('DELETE FROM menu_items WHERE id=?', [id]);
      return res.status(200).json({ message: 'Deleted successfully' });
    } catch (err) {
      return res.status(500).json({ message: 'Server error' });
    }
  }

  return res.status(405).end();
}

export default requireAuth(handler);
