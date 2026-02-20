// PATH: pages/api/accounts/expenses/[id].js

import pool from '../../../../lib/db';
import { requireAuth } from '../../../../lib/auth';

async function handler(req, res) {
  const { id } = req.query;

  if (req.method === 'PUT') {
    const { category_id, title, amount, payment_method, paid_to, reference_no, expense_date, notes, status } = req.body;
    if (!title)        return res.status(400).json({ message: 'Title is required' });
    if (!amount)       return res.status(400).json({ message: 'Amount is required' });
    if (!expense_date) return res.status(400).json({ message: 'Date is required' });
    try {
      await pool.query(
        `UPDATE expenses SET category_id=?, title=?, amount=?, payment_method=?, paid_to=?,
         reference_no=?, expense_date=?, notes=?, status=? WHERE id=?`,
        [category_id || null, title, parseFloat(amount), payment_method || 'cash',
         paid_to || null, reference_no || null, expense_date, notes || null, status || 'paid', id]
      );
      return res.status(200).json({ message: 'Updated successfully' });
    } catch (err) { return res.status(500).json({ message: 'Server error' }); }
  }

  if (req.method === 'DELETE') {
    try {
      await pool.query('DELETE FROM expenses WHERE id=?', [id]);
      return res.status(200).json({ message: 'Deleted successfully' });
    } catch (err) { return res.status(500).json({ message: 'Server error' }); }
  }

  return res.status(405).end();
}

export default requireAuth(handler);
