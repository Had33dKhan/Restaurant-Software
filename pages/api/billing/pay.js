// PATH: pages/api/billing/pay.js

import pool from '../../../lib/db';
import { requireAuth } from '../../../lib/auth';

async function handler(req, res) {
  if (req.method !== 'POST') return res.status(405).end();

  const { order_id, method, discount_amount } = req.body;
  if (!order_id || !method) return res.status(400).json({ message: 'order_id and method are required' });

  const conn = await pool.getConnection();
  try {
    await conn.beginTransaction();

    // Get order
    const [[order]] = await conn.query('SELECT * FROM orders WHERE id = ?', [order_id]);
    if (!order) return res.status(404).json({ message: 'Order not found' });

    const discount   = parseFloat(discount_amount || 0);
    const new_total  = parseFloat((parseFloat(order.total_amount) - discount).toFixed(2));

    // Update order with discount and mark completed
    await conn.query(
      'UPDATE orders SET status = "completed", discount_amount = ?, total_amount = ? WHERE id = ?',
      [discount, new_total, order_id]
    );

    // Record payment
    await conn.query(
      'INSERT INTO payments (order_id, amount, method, status) VALUES (?, ?, ?, "completed")',
      [order_id, new_total, method]
    );

    // Free the table
    if (order.table_id) {
      await conn.query('UPDATE restaurant_tables SET status = "available" WHERE id = ?', [order.table_id]);
    }

    await conn.commit();
    return res.status(200).json({ message: 'Payment recorded', total: new_total });
  } catch (err) {
    await conn.rollback();
    console.error(err);
    return res.status(500).json({ message: 'Server error' });
  } finally {
    conn.release();
  }
}

export default requireAuth(handler);
