// PATH: pages/api/accounts/summary.js

import pool from '../../../lib/db';
import { requireAuth } from '../../../lib/auth';

async function handler(req, res) {
  if (req.method !== 'GET') return res.status(405).end();
  const { from, to } = req.query;
  const dateFrom = from || new Date(new Date().getFullYear(), new Date().getMonth(), 1).toISOString().split('T')[0];
  const dateTo   = to   || new Date().toISOString().split('T')[0];

  try {
    // Total revenue (completed orders)
    const [[revenue]] = await pool.query(`
      SELECT COALESCE(SUM(total_amount), 0) as total_revenue
      FROM orders WHERE status = 'completed' AND DATE(created_at) BETWEEN ? AND ?
    `, [dateFrom, dateTo]);

    // Total expenses (paid)
    const [[expenseTotals]] = await pool.query(`
      SELECT
        COALESCE(SUM(CASE WHEN status='paid' THEN amount ELSE 0 END), 0) as total_paid,
        COALESCE(SUM(CASE WHEN status='pending' THEN amount ELSE 0 END), 0) as total_pending,
        COUNT(*) as total_count
      FROM expenses WHERE expense_date BETWEEN ? AND ?
    `, [dateFrom, dateTo]);

    // Expenses by category
    const [byCategory] = await pool.query(`
      SELECT ec.name, ec.icon, ec.color,
        COALESCE(SUM(e.amount), 0) as total,
        COUNT(e.id) as count
      FROM expense_categories ec
      LEFT JOIN expenses e ON e.category_id = ec.id AND e.expense_date BETWEEN ? AND ? AND e.status = 'paid'
      WHERE ec.status = 'active'
      GROUP BY ec.id HAVING total > 0
      ORDER BY total DESC
    `, [dateFrom, dateTo]);

    // Daily expenses for chart
    const [dailyExpenses] = await pool.query(`
      SELECT expense_date as date, COALESCE(SUM(amount), 0) as expenses
      FROM expenses WHERE status='paid' AND expense_date BETWEEN ? AND ?
      GROUP BY expense_date ORDER BY expense_date ASC
    `, [dateFrom, dateTo]);

    // Daily revenue for same period
    const [dailyRevenue] = await pool.query(`
      SELECT DATE(created_at) as date, COALESCE(SUM(total_amount), 0) as revenue
      FROM orders WHERE status='completed' AND DATE(created_at) BETWEEN ? AND ?
      GROUP BY DATE(created_at) ORDER BY date ASC
    `, [dateFrom, dateTo]);

    // By payment method
    const [byPaymentMethod] = await pool.query(`
      SELECT payment_method, COALESCE(SUM(amount), 0) as total, COUNT(*) as count
      FROM expenses WHERE status='paid' AND expense_date BETWEEN ? AND ?
      GROUP BY payment_method
    `, [dateFrom, dateTo]);

    const totalRevenue  = parseFloat(revenue.total_revenue || 0);
    const totalExpenses = parseFloat(expenseTotals.total_paid || 0);
    const netProfit     = parseFloat((totalRevenue - totalExpenses).toFixed(2));
    const profitMargin  = totalRevenue > 0 ? parseFloat(((netProfit / totalRevenue) * 100).toFixed(1)) : 0;

    return res.status(200).json({
      dateFrom, dateTo,
      totalRevenue, totalExpenses, netProfit, profitMargin,
      pendingExpenses: parseFloat(expenseTotals.total_pending || 0),
      expenseCount: expenseTotals.total_count,
      byCategory, dailyExpenses, dailyRevenue, byPaymentMethod,
    });
  } catch (err) {
    console.error(err);
    return res.status(500).json({ message: 'Server error' });
  }
}

export default requireAuth(handler);
