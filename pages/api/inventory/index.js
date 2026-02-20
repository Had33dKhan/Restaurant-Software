// PATH: pages/api/inventory/index.js

import pool from '../../../lib/db';
import { requireAuth } from '../../../lib/auth';

async function handler(req, res) {
  if (req.method === 'GET') {
    try {
      const [rows] = await pool.query(`
        SELECT * FROM inventory ORDER BY 
        CASE status WHEN 'out_of_stock' THEN 1 WHEN 'low_stock' THEN 2 ELSE 3 END, 
        name ASC
      `);
      return res.status(200).json(rows);
    } catch (err) {
      return res.status(500).json({ message: 'Server error' });
    }
  }

  if (req.method === 'POST') {
    const { name, unit, quantity, min_quantity, cost_per_unit, supplier } = req.body;
    if (!name) return res.status(400).json({ message: 'Item name is required' });

    const qty     = parseFloat(quantity  || 0);
    const minQty  = parseFloat(min_quantity || 0);
    const status  = qty <= 0 ? 'out_of_stock' : qty <= minQty ? 'low_stock' : 'in_stock';

    try {
      const [result] = await pool.query(
        'INSERT INTO inventory (name, unit, quantity, min_quantity, cost_per_unit, supplier, status) VALUES (?, ?, ?, ?, ?, ?, ?)',
        [name, unit || null, qty, minQty, parseFloat(cost_per_unit || 0), supplier || null, status]
      );
      return res.status(201).json({ id: result.insertId, name });
    } catch (err) {
      return res.status(500).json({ message: 'Server error' });
    }
  }

  return res.status(405).end();
}

export default requireAuth(handler);
