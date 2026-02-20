// PATH: pages/api/accounts/expenses.js

import pool from '../../../lib/db';
import { requireAuth } from '../../../lib/auth';

async function handler(req, res) {
  if (req.method === 'GET') {
    try {
      const { from, to, category_id, status, payment_method } = req.query;
      let query = `
        SELECT e.*, ec.name as category_name, ec.icon as category_icon, ec.color as category_color,
          u.name as created_by_name
        FROM expenses e
        LEFT JOIN expense_categories ec ON ec.id = e.category_id
        LEFT JOIN users u ON u.id = e.created_by
        WHERE 1=1
      `;
      const params = [];
      if (from)           { query += ' AND e.expense_date >= ?';    params.push(from); }
      if (to)             { query += ' AND e.expense_date <= ?';    params.push(to); }
      if (category_id)    { query += ' AND e.category_id = ?';      params.push(category_id); }
      if (status)         { query += ' AND e.status = ?';           params.push(status); }
      if (payment_method) { query += ' AND e.payment_method = ?';   params.push(payment_method); }
      query += ' ORDER BY e.expense_date DESC, e.created_at DESC';
      const [rows] = await pool.query(query, params);
      return res.status(200).json(rows);
    } catch (err) {
      console.error(err);
      return res.status(500).json({ message: 'Server error' });
    }
  }

  if (req.method === 'POST') {
    const { category_id, title, amount, payment_method, paid_to, reference_no, expense_date, notes, status } = req.body;
    if (!title)        return res.status(400).json({ message: 'Title is required' });
    if (!amount)       return res.status(400).json({ message: 'Amount is required' });
    if (!expense_date) return res.status(400).json({ message: 'Date is required' });

    try {
      const [result] = await pool.query(
        `INSERT INTO expenses (category_id, title, amount, payment_method, paid_to, reference_no, expense_date, notes, status, created_by)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
        [category_id || null, title, parseFloat(amount), payment_method || 'cash',
         paid_to || null, reference_no || null, expense_date, notes || null,
         status || 'paid', req.user?.id || null]
      );
      return res.status(201).json({ id: result.insertId, title });
    } catch (err) {
      console.error(err);
      return res.status(500).json({ message: 'Server error' });
    }
  }

  return res.status(405).end();
}

export default requireAuth(handler);
