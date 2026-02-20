// PATH: pages/api/billing/receipt.js

import pool from '../../../lib/db';
import { requireAuth } from '../../../lib/auth';

async function handler(req, res) {
  if (req.method !== 'GET') return res.status(405).end();
  const { order_id } = req.query;

  try {
    const [[order]] = await pool.query(`
      SELECT o.*, t.table_number, c.name as customer_name, c.phone as customer_phone,
        p.method as payment_method, p.created_at as paid_at
      FROM orders o
      LEFT JOIN restaurant_tables t ON t.id = o.table_id
      LEFT JOIN customers c ON c.id = o.customer_id
      LEFT JOIN payments p ON p.order_id = o.id
      WHERE o.id = ?
    `, [order_id]);

    if (!order) return res.status(404).json({ message: 'Order not found' });

    const [items] = await pool.query('SELECT * FROM order_items WHERE order_id = ?', [order_id]);
    const [settingsRows] = await pool.query('SELECT key_name, value FROM settings');
    const settings = settingsRows.reduce((acc, r) => { acc[r.key_name] = r.value; return acc; }, {});

    order.items    = items;
    order.settings = settings;
    return res.status(200).json(order);
  } catch (err) {
    console.error(err);
    return res.status(500).json({ message: 'Server error' });
  }
}

export default requireAuth(handler);
