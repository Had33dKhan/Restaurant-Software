// PATH: pages/api/orders/index.js

import pool from '../../../lib/db';
import { requireAuth } from '../../../lib/auth';

async function handler(req, res) {
  if (req.method === 'GET') {
    try {
      const { status, date, order_type } = req.query;
      let query = `
        SELECT o.*, 
          t.table_number,
          c.name as customer_name,
          u.name as waiter_name,
          COUNT(oi.id) as item_count
        FROM orders o
        LEFT JOIN restaurant_tables t ON t.id = o.table_id
        LEFT JOIN customers c ON c.id = o.customer_id
        LEFT JOIN users u ON u.id = o.waiter_id
        LEFT JOIN order_items oi ON oi.order_id = o.id
        WHERE 1=1
      `;
      const params = [];
      if (status)     { query += ' AND o.status = ?';      params.push(status); }
      if (order_type) { query += ' AND o.order_type = ?';  params.push(order_type); }
      if (date)       { query += ' AND DATE(o.created_at) = ?'; params.push(date); }
      query += ' GROUP BY o.id ORDER BY o.created_at DESC';

      const [rows] = await pool.query(query, params);
      return res.status(200).json(rows);
    } catch (err) {
      console.error(err);
      return res.status(500).json({ message: 'Server error' });
    }
  }

  if (req.method === 'POST') {
    const { order_type, table_id, customer_name, customer_phone, items, notes, tax_rate } = req.body;
    if (!items || items.length === 0) return res.status(400).json({ message: 'Order must have at least one item' });

    const conn = await pool.getConnection();
    try {
      await conn.beginTransaction();

      // Generate order number
      const now = new Date();
      const order_number = `ORD-${now.getFullYear()}${String(now.getMonth()+1).padStart(2,'0')}${String(now.getDate()).padStart(2,'0')}-${Date.now().toString().slice(-5)}`;

      // Handle customer
      let customer_id = null;
      if (customer_name) {
        const [existCust] = await conn.query('SELECT id FROM customers WHERE phone = ?', [customer_phone || '']);
        if (existCust.length > 0) {
          customer_id = existCust[0].id;
        } else {
          const [custResult] = await conn.query(
            'INSERT INTO customers (name, phone) VALUES (?, ?)',
            [customer_name, customer_phone || null]
          );
          customer_id = custResult.insertId;
        }
      }

      // Calculate totals
      const subtotal = items.reduce((sum, item) => sum + (parseFloat(item.price) * parseInt(item.quantity)), 0);
      const tax      = parseFloat(tax_rate || 0);
      const tax_amount = parseFloat(((subtotal * tax) / 100).toFixed(2));
      const total_amount = parseFloat((subtotal + tax_amount).toFixed(2));

      // Update table status if dine_in
      if (order_type === 'dine_in' && table_id) {
        await conn.query('UPDATE restaurant_tables SET status = "occupied" WHERE id = ?', [table_id]);
      }

      // Create order
      const [orderResult] = await conn.query(
        `INSERT INTO orders (order_number, order_type, table_id, customer_id, status, subtotal, tax_amount, total_amount, notes)
         VALUES (?, ?, ?, ?, 'pending', ?, ?, ?, ?)`,
        [order_number, order_type || 'dine_in', table_id || null, customer_id, subtotal, tax_amount, total_amount, notes || null]
      );
      const order_id = orderResult.insertId;

      // Insert order items
      for (const item of items) {
        await conn.query(
          'INSERT INTO order_items (order_id, menu_item_id, name, price, quantity, notes) VALUES (?, ?, ?, ?, ?, ?)',
          [order_id, item.menu_item_id || null, item.name, item.price, item.quantity, item.notes || null]
        );
      }

      await conn.commit();
      return res.status(201).json({ id: order_id, order_number, total_amount });
    } catch (err) {
      await conn.rollback();
      console.error(err);
      return res.status(500).json({ message: 'Server error' });
    } finally {
      conn.release();
    }
  }

  return res.status(405).end();
}

export default requireAuth(handler);
