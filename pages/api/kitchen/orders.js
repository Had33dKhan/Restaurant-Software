// PATH: pages/api/kitchen/orders.js

import pool from '../../../lib/db';
import { requireAuth } from '../../../lib/auth';

async function handler(req, res) {
  if (req.method === 'GET') {
    try {
      const [orders] = await pool.query(`
        SELECT o.id, o.order_number, o.order_type, o.status, o.notes, o.created_at,
          t.table_number,
          c.name as customer_name
        FROM orders o
        LEFT JOIN restaurant_tables t ON t.id = o.table_id
        LEFT JOIN customers c ON c.id = o.customer_id
        WHERE o.status IN ('pending', 'in_kitchen', 'ready')
        ORDER BY o.created_at ASC
      `);

      const [allItems] = await pool.query(`
        SELECT oi.* FROM order_items oi
        INNER JOIN orders o ON o.id = oi.order_id
        WHERE o.status IN ('pending', 'in_kitchen', 'ready')
      `);

      const result = orders.map(order => ({
        ...order,
        items: allItems.filter(i => i.order_id === order.id),
      }));

      return res.status(200).json(result);
    } catch (err) {
      console.error(err);
      return res.status(500).json({ message: 'Server error' });
    }
  }
  return res.status(405).end();
}

export default requireAuth(handler);
