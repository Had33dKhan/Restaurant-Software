// PATH: pages/api/orders/[id].js

import pool from '../../../lib/db';
import { requireAuth } from '../../../lib/auth';

async function handler(req, res) {
  const { id } = req.query;

  if (req.method === 'GET') {
    try {
      const [[order]] = await pool.query(`
        SELECT o.*, t.table_number, c.name as customer_name, c.phone as customer_phone, u.name as waiter_name
        FROM orders o
        LEFT JOIN restaurant_tables t ON t.id = o.table_id
        LEFT JOIN customers c ON c.id = o.customer_id
        LEFT JOIN users u ON u.id = o.waiter_id
        WHERE o.id = ?
      `, [id]);

      if (!order) return res.status(404).json({ message: 'Order not found' });

      const [items] = await pool.query('SELECT * FROM order_items WHERE order_id = ?', [id]);
      order.items = items;

      return res.status(200).json(order);
    } catch (err) {
      return res.status(500).json({ message: 'Server error' });
    }
  }

  if (req.method === 'PUT') {
    const { status } = req.body;
    const allowed = ['pending', 'in_kitchen', 'ready', 'served', 'completed', 'cancelled'];
    if (!allowed.includes(status)) return res.status(400).json({ message: 'Invalid status' });

    try {
      await pool.query('UPDATE orders SET status = ? WHERE id = ?', [status, id]);

      // Free table if order completed or cancelled
      if (status === 'completed' || status === 'cancelled') {
        const [[order]] = await pool.query('SELECT table_id FROM orders WHERE id = ?', [id]);
        if (order?.table_id) {
          await pool.query('UPDATE restaurant_tables SET status = "available" WHERE id = ?', [order.table_id]);
        }
      }
      return res.status(200).json({ message: 'Status updated' });
    } catch (err) {
      return res.status(500).json({ message: 'Server error' });
    }
  }

  if (req.method === 'DELETE') {
    try {
      const [[order]] = await pool.query('SELECT table_id, status FROM orders WHERE id = ?', [id]);
      if (order?.table_id && order.status !== 'completed') {
        await pool.query('UPDATE restaurant_tables SET status = "available" WHERE id = ?', [order.table_id]);
      }
      await pool.query('DELETE FROM orders WHERE id = ?', [id]);
      return res.status(200).json({ message: 'Deleted' });
    } catch (err) {
      return res.status(500).json({ message: 'Server error' });
    }
  }

  return res.status(405).end();
}

export default requireAuth(handler);
