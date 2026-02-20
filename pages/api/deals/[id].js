// PATH: pages/api/deals/[id].js

import pool from '../../../lib/db';
import { requireAuth } from '../../../lib/auth';

async function handler(req, res) {
  const { id } = req.query;

  if (req.method === 'GET') {
    try {
      const [[deal]] = await pool.query('SELECT * FROM deals WHERE id = ?', [id]);
      if (!deal) return res.status(404).json({ message: 'Deal not found' });

      const [items] = await pool.query(`
        SELECT di.*, m.name as item_name, m.price as item_price, m.description as item_description
        FROM deal_items di
        INNER JOIN menu_items m ON m.id = di.menu_item_id
        WHERE di.deal_id = ?
      `, [id]);

      return res.status(200).json({ ...deal, items });
    } catch (err) {
      return res.status(500).json({ message: 'Server error' });
    }
  }

  if (req.method === 'PUT') {
    const { name, description, deal_type, deal_price, status, start_date, end_date, items } = req.body;
    if (!name)         return res.status(400).json({ message: 'Deal name is required' });
    if (!deal_price)   return res.status(400).json({ message: 'Deal price is required' });
    if (!items?.length) return res.status(400).json({ message: 'Add at least one item' });

    const conn = await pool.getConnection();
    try {
      await conn.beginTransaction();

      // Recalculate original price
      const itemIds = items.map(i => i.menu_item_id);
      const [menuItems] = await conn.query(
        `SELECT id, price FROM menu_items WHERE id IN (${itemIds.map(() => '?').join(',')})`,
        itemIds
      );
      const priceMap = menuItems.reduce((acc, m) => { acc[m.id] = parseFloat(m.price); return acc; }, {});
      const original_price = items.reduce((sum, i) => sum + (priceMap[i.menu_item_id] || 0) * (i.quantity || 1), 0);
      const discount_percent = original_price > 0
        ? parseFloat((((original_price - parseFloat(deal_price)) / original_price) * 100).toFixed(2))
        : 0;

      await conn.query(
        `UPDATE deals SET name=?, description=?, deal_type=?, original_price=?, deal_price=?,
         discount_percent=?, status=?, start_date=?, end_date=? WHERE id=?`,
        [name, description || null, deal_type || 'combo', original_price, parseFloat(deal_price),
         discount_percent, status || 'active', start_date || null, end_date || null, id]
      );

      // Replace deal items
      await conn.query('DELETE FROM deal_items WHERE deal_id = ?', [id]);
      for (const item of items) {
        await conn.query(
          'INSERT INTO deal_items (deal_id, menu_item_id, quantity) VALUES (?, ?, ?)',
          [id, item.menu_item_id, item.quantity || 1]
        );
      }

      await conn.commit();
      return res.status(200).json({ message: 'Updated successfully' });
    } catch (err) {
      await conn.rollback();
      return res.status(500).json({ message: 'Server error' });
    } finally {
      conn.release();
    }
  }

  if (req.method === 'PATCH') {
    // Quick status toggle
    const { status } = req.body;
    try {
      await pool.query('UPDATE deals SET status=? WHERE id=?', [status, id]);
      return res.status(200).json({ message: 'Status updated' });
    } catch (err) {
      return res.status(500).json({ message: 'Server error' });
    }
  }

  if (req.method === 'DELETE') {
    try {
      await pool.query('DELETE FROM deals WHERE id=?', [id]);
      return res.status(200).json({ message: 'Deleted' });
    } catch (err) {
      return res.status(500).json({ message: 'Server error' });
    }
  }

  return res.status(405).end();
}

export default requireAuth(handler);
