// PATH: pages/api/billing/index.js

import pool from '../../../lib/db';
import { requireAuth } from '../../../lib/auth';

async function handler(req, res) {
  if (req.method === 'GET') {
    try {
      const { status, date } = req.query;
      let query = `
        SELECT o.*,
          t.table_number,
          c.name  as customer_name,
          c.phone as customer_phone,
          p.id    as payment_id,
          p.method as payment_method,
          p.status as payment_status
        FROM orders o
        LEFT JOIN restaurant_tables t ON t.id = o.table_id
        LEFT JOIN customers c ON c.id = o.customer_id
        LEFT JOIN payments p ON p.order_id = o.id
        WHERE o.status NOT IN ('cancelled')
      `;
      const params = [];
      if (status) { query += ' AND o.status = ?';          params.push(status); }
      if (date)   { query += ' AND DATE(o.created_at) = ?'; params.push(date); }
      query += ' ORDER BY o.created_at DESC';

      const [rows] = await pool.query(query, params);
      return res.status(200).json(rows);
    } catch (err) {
      console.error(err);
      return res.status(500).json({ message: 'Server error' });
    }
  }
  return res.status(405).end();
}

export default requireAuth(handler);
