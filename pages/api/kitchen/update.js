// PATH: pages/api/kitchen/update.js

import pool from '../../../lib/db';
import { requireAuth } from '../../../lib/auth';

async function handler(req, res) {
  if (req.method !== 'PUT') return res.status(405).end();

  const { order_id, item_id, type, status } = req.body;

  try {
    if (type === 'order') {
      // Update entire order status
      const allowed = ['pending', 'in_kitchen', 'ready', 'served', 'completed', 'cancelled'];
      if (!allowed.includes(status)) return res.status(400).json({ message: 'Invalid status' });

      await pool.query('UPDATE orders SET status = ? WHERE id = ?', [status, order_id]);

      if (status === 'completed' || status === 'cancelled') {
        const [[order]] = await pool.query('SELECT table_id FROM orders WHERE id = ?', [order_id]);
        if (order?.table_id) {
          await pool.query('UPDATE restaurant_tables SET status = "available" WHERE id = ?', [order.table_id]);
        }
      }
    } else if (type === 'item') {
      // Update single item status
      const allowed = ['pending', 'preparing', 'ready', 'served'];
      if (!allowed.includes(status)) return res.status(400).json({ message: 'Invalid item status' });
      await pool.query('UPDATE order_items SET status = ? WHERE id = ?', [status, item_id]);
    }

    return res.status(200).json({ message: 'Updated successfully' });
  } catch (err) {
    console.error(err);
    return res.status(500).json({ message: 'Server error' });
  }
}

export default requireAuth(handler);
