// PATH: pages/api/reports/orders-list.js

import pool from '../../../lib/db';
import { requireAuth } from '../../../lib/auth';

async function handler(req, res) {
  if (req.method !== 'GET') return res.status(405).end();

  const { from, to, status, order_type } = req.query;
  const dateFrom = from || new Date(new Date().setDate(1)).toISOString().split('T')[0];
  const dateTo   = to   || new Date().toISOString().split('T')[0];

  try {
    let query = `
      SELECT o.id, o.order_number, o.order_type, o.status,
        o.subtotal, o.tax_amount, o.discount_amount, o.total_amount,
        o.created_at, t.table_number, c.name as customer_name,
        COUNT(oi.id) as item_count
      FROM orders o
      LEFT JOIN restaurant_tables t ON t.id = o.table_id
      LEFT JOIN customers c ON c.id = o.customer_id
      LEFT JOIN order_items oi ON oi.order_id = o.id
      WHERE DATE(o.created_at) BETWEEN ? AND ?
    `;
    const params = [dateFrom, dateTo];
    if (status     && status !== 'all')     { query += ' AND o.status = ?';     params.push(status); }
    if (order_type && order_type !== 'all') { query += ' AND o.order_type = ?'; params.push(order_type); }
    query += ' GROUP BY o.id ORDER BY o.created_at DESC LIMIT 500';

    const [rows] = await pool.query(query, params);
    return res.status(200).json(rows);
  } catch (err) {
    return res.status(500).json({ message: 'Server error' });
  }
}

export default requireAuth(handler);
