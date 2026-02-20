// PATH: pages/api/customers/[id].js

import pool from '../../../lib/db';
import { requireAuth } from '../../../lib/auth';

async function handler(req, res) {
  const { id } = req.query;

  if (req.method === 'GET') {
    try {
      const [[customer]] = await pool.query('SELECT * FROM customers WHERE id = ?', [id]);
      if (!customer) return res.status(404).json({ message: 'Customer not found' });

      const [orders] = await pool.query(`
        SELECT o.id, o.order_number, o.order_type, o.status, o.total_amount, o.created_at,
          COUNT(oi.id) as item_count
        FROM orders o
        LEFT JOIN order_items oi ON oi.order_id = o.id
        WHERE o.customer_id = ?
        GROUP BY o.id
        ORDER BY o.created_at DESC
        LIMIT 20
      `, [id]);

      return res.status(200).json({ ...customer, orders });
    } catch (err) {
      return res.status(500).json({ message: 'Server error' });
    }
  }

  if (req.method === 'PUT') {
    const { name, phone, email, address } = req.body;
    if (!name) return res.status(400).json({ message: 'Name is required' });
    try {
      await pool.query(
        'UPDATE customers SET name=?, phone=?, email=?, address=? WHERE id=?',
        [name, phone || null, email || null, address || null, id]
      );
      return res.status(200).json({ message: 'Updated successfully' });
    } catch (err) {
      return res.status(500).json({ message: 'Server error' });
    }
  }

  if (req.method === 'DELETE') {
    try {
      await pool.query('DELETE FROM customers WHERE id=?', [id]);
      return res.status(200).json({ message: 'Deleted successfully' });
    } catch (err) {
      return res.status(500).json({ message: 'Server error' });
    }
  }

  return res.status(405).end();
}

export default requireAuth(handler);
