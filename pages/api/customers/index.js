// PATH: pages/api/customers/index.js

import pool from '../../../lib/db';
import { requireAuth } from '../../../lib/auth';

async function handler(req, res) {
  if (req.method === 'GET') {
    try {
      const [rows] = await pool.query(`
        SELECT c.*,
          COUNT(o.id) as total_orders,
          COALESCE(SUM(o.total_amount), 0) as total_spent,
          MAX(o.created_at) as last_order_date
        FROM customers c
        LEFT JOIN orders o ON o.customer_id = c.id AND o.status = 'completed'
        GROUP BY c.id
        ORDER BY c.created_at DESC
      `);
      return res.status(200).json(rows);
    } catch (err) {
      return res.status(500).json({ message: 'Server error' });
    }
  }

  if (req.method === 'POST') {
    const { name, phone, email, address } = req.body;
    if (!name) return res.status(400).json({ message: 'Customer name is required' });
    try {
      const [result] = await pool.query(
        'INSERT INTO customers (name, phone, email, address) VALUES (?, ?, ?, ?)',
        [name, phone || null, email || null, address || null]
      );
      return res.status(201).json({ id: result.insertId, name, phone, email });
    } catch (err) {
      return res.status(500).json({ message: 'Server error' });
    }
  }

  return res.status(405).end();
}

export default requireAuth(handler);
