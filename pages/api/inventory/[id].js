// PATH: pages/api/inventory/[id].js

import pool from '../../../lib/db';
import { requireAuth } from '../../../lib/auth';

async function handler(req, res) {
  const { id } = req.query;

  if (req.method === 'PUT') {
    const { name, unit, quantity, min_quantity, cost_per_unit, supplier } = req.body;
    if (!name) return res.status(400).json({ message: 'Item name is required' });

    const qty    = parseFloat(quantity || 0);
    const minQty = parseFloat(min_quantity || 0);
    const status = qty <= 0 ? 'out_of_stock' : qty <= minQty ? 'low_stock' : 'in_stock';

    try {
      await pool.query(
        'UPDATE inventory SET name=?, unit=?, quantity=?, min_quantity=?, cost_per_unit=?, supplier=?, status=? WHERE id=?',
        [name, unit || null, qty, minQty, parseFloat(cost_per_unit || 0), supplier || null, status, id]
      );
      return res.status(200).json({ message: 'Updated successfully' });
    } catch (err) {
      return res.status(500).json({ message: 'Server error' });
    }
  }

  if (req.method === 'DELETE') {
    try {
      await pool.query('DELETE FROM inventory WHERE id=?', [id]);
      return res.status(200).json({ message: 'Deleted successfully' });
    } catch (err) {
      return res.status(500).json({ message: 'Server error' });
    }
  }

  return res.status(405).end();
}

export default requireAuth(handler);
