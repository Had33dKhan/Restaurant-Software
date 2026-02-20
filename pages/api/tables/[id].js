// PATH: pages/api/tables/[id].js

import pool from '../../../lib/db';
import { requireAuth } from '../../../lib/auth';

async function handler(req, res) {
  const { id } = req.query;

  if (req.method === 'PUT') {
    const { table_number, capacity, section, status } = req.body;
    try {
      await pool.query(
        'UPDATE restaurant_tables SET table_number=?, capacity=?, section=?, status=? WHERE id=?',
        [table_number, capacity, section, status, id]
      );
      return res.status(200).json({ message: 'Updated successfully' });
    } catch (err) {
      return res.status(500).json({ message: 'Server error' });
    }
  }

  if (req.method === 'DELETE') {
    try {
      await pool.query('DELETE FROM restaurant_tables WHERE id=?', [id]);
      return res.status(200).json({ message: 'Deleted successfully' });
    } catch (err) {
      return res.status(500).json({ message: 'Server error' });
    }
  }

  return res.status(405).end();
}

export default requireAuth(handler);
