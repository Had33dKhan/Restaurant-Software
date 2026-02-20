// PATH: pages/api/inventory/restock.js

import pool from '../../../lib/db';
import { requireAuth } from '../../../lib/auth';

async function handler(req, res) {
  if (req.method !== 'PUT') return res.status(405).end();

  const { id, amount } = req.body;
  if (!id || !amount || parseFloat(amount) <= 0) {
    return res.status(400).json({ message: 'Valid item ID and amount required' });
  }

  try {
    const [[item]] = await pool.query('SELECT * FROM inventory WHERE id=?', [id]);
    if (!item) return res.status(404).json({ message: 'Item not found' });

    const newQty  = parseFloat(item.quantity) + parseFloat(amount);
    const status  = newQty <= 0 ? 'out_of_stock' : newQty <= parseFloat(item.min_quantity) ? 'low_stock' : 'in_stock';

    await pool.query('UPDATE inventory SET quantity=?, status=? WHERE id=?', [newQty, status, id]);
    return res.status(200).json({ message: 'Restocked successfully', new_quantity: newQty });
  } catch (err) {
    return res.status(500).json({ message: 'Server error' });
  }
}

export default requireAuth(handler);
