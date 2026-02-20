// PATH: pages/api/reports/summary.js

import pool from '../../../lib/db';
import { requireAuth } from '../../../lib/auth';

async function handler(req, res) {
  if (req.method !== 'GET') return res.status(405).end();

  const { from, to } = req.query;
  const dateFrom = from || new Date(new Date().setDate(1)).toISOString().split('T')[0]; // start of month
  const dateTo   = to   || new Date().toISOString().split('T')[0]; // today

  try {
    // Total revenue & orders in range
    const [[revenue]] = await pool.query(`
      SELECT 
        COUNT(*) as total_orders,
        COALESCE(SUM(total_amount), 0) as total_revenue,
        COALESCE(SUM(subtotal), 0) as total_subtotal,
        COALESCE(SUM(tax_amount), 0) as total_tax,
        COALESCE(SUM(discount_amount), 0) as total_discount,
        COALESCE(AVG(total_amount), 0) as avg_order_value
      FROM orders
      WHERE status = 'completed'
      AND DATE(created_at) BETWEEN ? AND ?
    `, [dateFrom, dateTo]);

    // Orders by type
    const [byType] = await pool.query(`
      SELECT order_type, COUNT(*) as count, COALESCE(SUM(total_amount), 0) as revenue
      FROM orders WHERE status = 'completed' AND DATE(created_at) BETWEEN ? AND ?
      GROUP BY order_type
    `, [dateFrom, dateTo]);

    // Daily revenue for chart
    const [dailyRevenue] = await pool.query(`
      SELECT DATE(created_at) as date,
        COUNT(*) as orders,
        COALESCE(SUM(total_amount), 0) as revenue
      FROM orders WHERE status = 'completed' AND DATE(created_at) BETWEEN ? AND ?
      GROUP BY DATE(created_at) ORDER BY date ASC
    `, [dateFrom, dateTo]);

    // Top selling items
    const [topItems] = await pool.query(`
      SELECT oi.name, 
        SUM(oi.quantity) as total_qty,
        SUM(oi.quantity * oi.price) as total_revenue
      FROM order_items oi
      INNER JOIN orders o ON o.id = oi.order_id
      WHERE o.status = 'completed' AND DATE(o.created_at) BETWEEN ? AND ?
      GROUP BY oi.name
      ORDER BY total_qty DESC
      LIMIT 10
    `, [dateFrom, dateTo]);

    // Top categories
    const [topCategories] = await pool.query(`
      SELECT c.name as category,
        SUM(oi.quantity) as total_qty,
        SUM(oi.quantity * oi.price) as total_revenue
      FROM order_items oi
      INNER JOIN orders o ON o.id = oi.order_id
      INNER JOIN menu_items m ON m.id = oi.menu_item_id
      INNER JOIN categories c ON c.id = m.category_id
      WHERE o.status = 'completed' AND DATE(o.created_at) BETWEEN ? AND ?
      GROUP BY c.name
      ORDER BY total_revenue DESC
      LIMIT 5
    `, [dateFrom, dateTo]);

    // Orders by hour (peak hours)
    const [peakHours] = await pool.query(`
      SELECT HOUR(created_at) as hour, COUNT(*) as count
      FROM orders WHERE status = 'completed' AND DATE(created_at) BETWEEN ? AND ?
      GROUP BY HOUR(created_at) ORDER BY hour ASC
    `, [dateFrom, dateTo]);

    // Cancelled orders
    const [[cancelled]] = await pool.query(`
      SELECT COUNT(*) as count FROM orders
      WHERE status = 'cancelled' AND DATE(created_at) BETWEEN ? AND ?
    `, [dateFrom, dateTo]);

    // New customers in range
    const [[newCustomers]] = await pool.query(`
      SELECT COUNT(*) as count FROM customers
      WHERE DATE(created_at) BETWEEN ? AND ?
    `, [dateFrom, dateTo]);

    return res.status(200).json({
      dateFrom, dateTo,
      revenue,
      byType,
      dailyRevenue,
      topItems,
      topCategories,
      peakHours,
      cancelled: cancelled.count,
      newCustomers: newCustomers.count,
    });
  } catch (err) {
    console.error(err);
    return res.status(500).json({ message: 'Server error' });
  }
}

export default requireAuth(handler);
