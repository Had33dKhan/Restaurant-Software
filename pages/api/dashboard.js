// PATH: pages/api/dashboard.js

import pool from '../../lib/db';
import { requireAuth } from '../../lib/auth';

async function handler(req, res) {
  if (req.method !== 'GET') return res.status(405).end();

  const today = new Date().toISOString().split('T')[0];

  try {
    // Today's orders count & revenue
    const [[orders]] = await pool.query(`
      SELECT 
        COUNT(*) as total_orders,
        COALESCE(SUM(CASE WHEN status = 'completed' THEN total_amount ELSE 0 END), 0) as revenue,
        COUNT(CASE WHEN status IN ('pending','in_kitchen','ready','served') THEN 1 END) as pending_orders
      FROM orders
      WHERE DATE(created_at) = ?
    `, [today]);

    // Table status counts
    const [[tables]] = await pool.query(`
      SELECT 
        COUNT(*) as total,
        COUNT(CASE WHEN status = 'occupied' THEN 1 END) as occupied,
        COUNT(CASE WHEN status = 'available' THEN 1 END) as available,
        COUNT(CASE WHEN status = 'reserved' THEN 1 END) as reserved
      FROM restaurant_tables
    `);

    // Recent 5 orders
    const [recentOrders] = await pool.query(`
      SELECT o.id, o.order_number, o.order_type, o.status, o.total_amount, o.created_at,
        t.table_number, c.name as customer_name, COUNT(oi.id) as item_count
      FROM orders o
      LEFT JOIN restaurant_tables t ON t.id = o.table_id
      LEFT JOIN customers c ON c.id = o.customer_id
      LEFT JOIN order_items oi ON oi.order_id = o.id
      WHERE DATE(o.created_at) = ?
      GROUP BY o.id
      ORDER BY o.created_at DESC
      LIMIT 5
    `, [today]);

    // Top selling items today
    const [topItems] = await pool.query(`
      SELECT oi.name, SUM(oi.quantity) as qty, SUM(oi.quantity * oi.price) as revenue
      FROM order_items oi
      INNER JOIN orders o ON o.id = oi.order_id
      WHERE DATE(o.created_at) = ? AND o.status = 'completed'
      GROUP BY oi.name
      ORDER BY qty DESC
      LIMIT 5
    `, [today]);

    return res.status(200).json({ orders, tables, recentOrders, topItems });
  } catch (err) {
    console.error(err);
    return res.status(500).json({ message: 'Server error' });
  }
}

export default requireAuth(handler);
