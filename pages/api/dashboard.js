// PATH: pages/api/dashboard.js

import pool from '../../lib/db';
import { requireAuth } from '../../lib/auth';

async function handler(req, res) {
  if (req.method !== 'GET') return res.status(405).end();

  const today = new Date().toISOString().split('T')[0];
  const monthStart = new Date(new Date().getFullYear(), new Date().getMonth(), 1).toISOString().split('T')[0];

  try {
    // Today's orders count, revenue, pending
    const [[orders]] = await pool.query(`
      SELECT
        COUNT(*) as total_orders,
        COALESCE(SUM(CASE WHEN status='completed' THEN total_amount ELSE 0 END), 0) as revenue,
        COUNT(CASE WHEN status IN ('pending','in_kitchen','ready','served') THEN 1 END) as pending_orders
      FROM orders WHERE DATE(created_at) = ?
    `, [today]);

    // Table status
    const [[tables]] = await pool.query(`
      SELECT
        COUNT(*) as total,
        COUNT(CASE WHEN status='occupied'  THEN 1 END) as occupied,
        COUNT(CASE WHEN status='available' THEN 1 END) as available,
        COUNT(CASE WHEN status='reserved'  THEN 1 END) as reserved
      FROM restaurant_tables
    `);

    // Total menu items count
    const [[menu]] = await pool.query(`SELECT COUNT(*) as total FROM menu_items WHERE status='available'`);

    // Total customers count
    const [[customers]] = await pool.query(`SELECT COUNT(*) as total FROM customers`);

    // Recent 5 orders today
    const [recentOrders] = await pool.query(`
      SELECT o.id, o.order_number, o.order_type, o.status, o.total_amount, o.created_at,
        t.table_number, c.name as customer_name, COUNT(oi.id) as item_count
      FROM orders o
      LEFT JOIN restaurant_tables t ON t.id = o.table_id
      LEFT JOIN customers c ON c.id = o.customer_id
      LEFT JOIN order_items oi ON oi.order_id = o.id
      WHERE DATE(o.created_at) = ?
      GROUP BY o.id ORDER BY o.created_at DESC LIMIT 5
    `, [today]);

    // Top selling items today (completed orders)
    const [topItems] = await pool.query(`
      SELECT oi.name, SUM(oi.quantity) as qty, SUM(oi.quantity * oi.price) as revenue
      FROM order_items oi
      INNER JOIN orders o ON o.id = oi.order_id
      WHERE DATE(o.created_at) = ? AND o.status = 'completed'
      GROUP BY oi.name ORDER BY qty DESC LIMIT 5
    `, [today]);

    // Daily revenue for this month (for chart)
    const [dailyRevenue] = await pool.query(`
      SELECT DATE(created_at) as date, COALESCE(SUM(total_amount), 0) as revenue
      FROM orders WHERE status='completed' AND DATE(created_at) >= ?
      GROUP BY DATE(created_at) ORDER BY date ASC
    `, [monthStart]);

    return res.status(200).json({
      orders,
      tables,
      menuCount:     menu.total || 0,
      customerCount: customers.total || 0,
      recentOrders,
      topItems,
      dailyRevenue,
    });
  } catch (err) {
    console.error(err);
    return res.status(500).json({ message: 'Server error' });
  }
}

export default requireAuth(handler);
