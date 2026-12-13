'use strict';
/**
 * MySQL 数据库驱动（可选）
 * 全部使用参数化查询（? 占位符），禁止字符串拼接 SQL。
 * 暴露与 json.js 完全一致的方法签名。
 */
const mysql = require('mysql2/promise');
const { db: cfg } = require('../config');
const { AppError } = require('../utils/response');

const pool = mysql.createPool({
  host: cfg.host, port: cfg.port, user: cfg.user,
  password: cfg.password, database: cfg.database,
  charset: 'utf8mb4', waitForConnections: true, connectionLimit: 10, queueLimit: 0,
});
const q = (sql, params = []) => pool.execute(sql, params);

// 行映射：snake_case -> camelCase
const mapUser = (r) => r && ({ id: r.id, username: r.username, passwordHash: r.password_hash, nickname: r.nickname, role: r.role, phone: r.phone });
const mapCat = (r) => r && ({ id: r.id, name: r.name, sort: r.sort, icon: r.icon });
const mapProduct = (r) => r && ({
  id: r.id, name: r.name, categoryId: r.category_id, price: Number(r.price), stock: r.stock,
  unit: r.unit, origin: r.origin, cover: r.cover, description: r.description, status: r.status,
  ...(r.category_name !== undefined ? { categoryName: r.category_name } : {}),
});
const mapCart = (r) => r && ({
  id: r.id, userId: r.user_id, productId: r.product_id, quantity: r.quantity, selected: r.selected,
  ...(r.name !== undefined ? { name: r.name, price: Number(r.price), cover: r.cover, stock: r.stock, unit: r.unit } : {}),
});
const mapOrder = (r) => r && ({
  id: r.id, orderNo: r.order_no, userId: r.user_id, totalAmount: Number(r.total_amount),
  status: r.status, receiver: r.receiver, phone: r.phone, address: r.address,
  createdAt: r.created_at ? new Date(r.created_at).toISOString() : r.createdAt,
});
const mapItem = (r) => r && ({ id: r.id, orderId: r.order_id, productId: r.product_id, productName: r.product_name, price: Number(r.price), quantity: r.quantity });

module.exports = {
  // ---- 用户 ----
  async getUserByUsername(username) {
    const [rows] = await q('SELECT * FROM users WHERE username = ? LIMIT 1', [username]);
    return mapUser(rows[0]);
  },
  async getUserById(id) {
    const [rows] = await q('SELECT * FROM users WHERE id = ? LIMIT 1', [id]);
    return mapUser(rows[0]);
  },
  async createUser({ username, passwordHash, nickname, role = 'user', phone = '' }) {
    const [dup] = await q('SELECT id FROM users WHERE username = ?', [username]);
    if (dup.length) throw new AppError(4001, '用户名已存在');
    const [res] = await q(
      'INSERT INTO users (username, password_hash, nickname, role, phone) VALUES (?,?,?,?,?)',
      [username, passwordHash, nickname, role, phone]
    );
    return this.getUserById(res.insertId);
  },

  // ---- 分类 ----
  async getCategories() {
    const [rows] = await q('SELECT * FROM categories ORDER BY sort ASC');
    return rows.map(mapCat);
  },
  async getCategoryById(id) {
    const [rows] = await q('SELECT * FROM categories WHERE id = ? LIMIT 1', [id]);
    return mapCat(rows[0]);
  },

  // ---- 商品 ----
  async getProducts({ keyword = '', categoryId, status, page = 1, size = 10 } = {}) {
    const where = [];
    const params = [];
    if (status !== undefined) { where.push('p.status = ?'); params.push(Number(status)); }
    if (categoryId) { where.push('p.category_id = ?'); params.push(Number(categoryId)); }
    if (keyword) { where.push('(p.name LIKE ? OR p.origin LIKE ?)'); params.push(`%${keyword}%`, `%${keyword}%`); }
    const wsql = where.length ? 'WHERE ' + where.join(' AND ') : '';
    const [[{ count }]] = await q(`SELECT COUNT(*) AS count FROM products p ${wsql}`, params);
    const [rows] = await q(
      `SELECT p.*, c.name AS category_name FROM products p LEFT JOIN categories c ON p.category_id = c.id ${wsql} ORDER BY p.id ASC LIMIT ? OFFSET ?`,
      [...params, Number(size), (page - 1) * size]
    );
    return { list: rows.map(mapProduct), total: count };
  },
  async getProductById(id) {
    const [rows] = await q(
      'SELECT p.*, c.name AS category_name FROM products p LEFT JOIN categories c ON p.category_id = c.id WHERE p.id = ? LIMIT 1',
      [id]
    );
    return mapProduct(rows[0]);
  },
  async createProduct(d) {
    const [res] = await q(
      'INSERT INTO products (name, category_id, price, stock, unit, origin, cover, description, status) VALUES (?,?,?,?,?,?,?,?,?)',
      [d.name, d.categoryId, d.price, d.stock, d.unit || '份', d.origin || '', d.cover || '', d.description || '', d.status ?? 1]
    );
    return this.getProductById(res.insertId);
  },
  async updateProduct(id, d) {
    const fields = ['name', 'category_id', 'price', 'stock', 'unit', 'origin', 'cover', 'description', 'status'];
    const map = { categoryId: 'category_id' };
    const sets = []; const params = [];
    for (const [k, v] of Object.entries(d)) {
      const col = map[k] || k;
      if (fields.includes(col)) { sets.push(`${col} = ?`); params.push(v); }
    }
    if (!sets.length) return this.getProductById(id);
    await q(`UPDATE products SET ${sets.join(',')} WHERE id = ?`, [...params, id]);
    return this.getProductById(id);
  },
  async deleteProduct(id) {
    const [res] = await q('DELETE FROM products WHERE id = ?', [id]);
    if (res.affectedRows) await q('DELETE FROM cart WHERE product_id = ?', [id]);
    return res.affectedRows > 0;
  },
  async adjustStock(id, delta) {
    const [rows] = await q('SELECT stock FROM products WHERE id = ?', [id]);
    if (!rows.length) throw new AppError(4004, '商品不存在');
    if (rows[0].stock + delta < 0) throw new AppError(4006, '库存不足');
    await q('UPDATE products SET stock = stock + ? WHERE id = ?', [delta, id]);
    return rows[0].stock + delta;
  },

  // ---- 购物车 ----
  async getCart(userId) {
    const [rows] = await q(
      `SELECT c.*, p.name, p.price, p.cover, p.stock, p.unit
       FROM cart c JOIN products p ON c.product_id = p.id WHERE c.user_id = ? ORDER BY c.id ASC`,
      [userId]
    );
    return rows.map(mapCart);
  },
  async getCartItem(userId, productId) {
    const [rows] = await q('SELECT * FROM cart WHERE user_id = ? AND product_id = ? LIMIT 1', [userId, productId]);
    return mapCart(rows[0]);
  },
  async getCartItemById(userId, itemId) {
    const [rows] = await q('SELECT * FROM cart WHERE user_id = ? AND id = ? LIMIT 1', [userId, itemId]);
    return mapCart(rows[0]);
  },
  async addToCart(userId, productId, quantity) {
    const exist = await this.getCartItem(userId, productId);
    if (exist) {
      await q('UPDATE cart SET quantity = quantity + ? WHERE user_id = ? AND product_id = ?', [quantity, userId, productId]);
      return this.getCartItem(userId, productId);
    }
    const [res] = await q('INSERT INTO cart (user_id, product_id, quantity, selected) VALUES (?,?,?,1)', [userId, productId, quantity]);
    const [rows] = await q('SELECT * FROM cart WHERE id = ?', [res.insertId]);
    return mapCart(rows[0]);
  },
  async updateCartItem(userId, itemId, { quantity, selected }) {
    const sets = []; const params = [];
    if (quantity !== undefined) { sets.push('quantity = ?'); params.push(quantity); }
    if (selected !== undefined) { sets.push('selected = ?'); params.push(selected ? 1 : 0); }
    if (!sets.length) return this.getCartItemById(userId, itemId);
    await q(`UPDATE cart SET ${sets.join(',')} WHERE user_id = ? AND id = ?`, [...params, userId, itemId]);
    return this.getCartItemById(userId, itemId);
  },
  async removeCartItem(userId, itemId) {
    const [res] = await q('DELETE FROM cart WHERE user_id = ? AND id = ?', [userId, itemId]);
    return res.affectedRows > 0;
  },

  // ---- 订单 ----
  async createOrder({ userId, orderNo, totalAmount, items, receiver, phone, address }) {
    const conn = await pool.getConnection();
    try {
      await conn.beginTransaction();
      const [res] = await conn.execute(
        'INSERT INTO orders (order_no, user_id, total_amount, status, receiver, phone, address) VALUES (?,?,?,?,?,?,?)',
        [orderNo, userId, totalAmount, 'pending', receiver, phone, address]
      );
      const orderId = res.insertId;
      const saved = [];
      for (const it of items) {
        const [r] = await conn.execute(
          'INSERT INTO order_items (order_id, product_id, product_name, price, quantity) VALUES (?,?,?,?,?)',
          [orderId, it.productId, it.name, it.price, it.quantity]
        );
        await conn.execute('UPDATE products SET stock = stock - ? WHERE id = ? AND stock >= ?', [it.quantity, it.productId, it.quantity]);
        saved.push({ id: r.insertId, orderId, productId: it.productId, productName: it.name, price: it.price, quantity: it.quantity });
      }
      for (const it of items) {
        if (it.cartId) await conn.execute('DELETE FROM cart WHERE id = ? AND user_id = ?', [it.cartId, userId]);
      }
      await conn.commit();
      return { id: orderId, orderNo, userId: Number(userId), totalAmount, status: 'pending', receiver, phone, address, createdAt: new Date().toISOString(), items: saved };
    } catch (e) {
      await conn.rollback();
      throw e;
    } finally {
      conn.release();
    }
  },
  async getOrders(userId, { page = 1, size = 10 } = {}) {
    const [[{ count }]] = await q('SELECT COUNT(*) AS count FROM orders WHERE user_id = ?', [userId]);
    const [rows] = await q('SELECT * FROM orders WHERE user_id = ? ORDER BY created_at DESC LIMIT ? OFFSET ?', [userId, Number(size), (page - 1) * size]);
    const list = [];
    for (const r of rows) {
      const [items] = await q('SELECT * FROM order_items WHERE order_id = ?', [r.id]);
      list.push({ ...mapOrder(r), items: items.map(mapItem) });
    }
    return { list, total: count };
  },
  async getOrderById(userId, id) {
    const [rows] = await q('SELECT * FROM orders WHERE id = ? AND user_id = ? LIMIT 1', [id, userId]);
    if (!rows.length) return undefined;
    const [items] = await q('SELECT * FROM order_items WHERE order_id = ?', [id]);
    return { ...mapOrder(rows[0]), items: items.map(mapItem) };
  },
  async updateOrderStatus(userId, id, status) {
    const order = await this.getOrderById(userId, id);
    if (!order) return undefined;
    if (status === 'cancelled' && order.status === 'pending') {
      const conn = await pool.getConnection();
      try {
        await conn.beginTransaction();
        for (const it of order.items) await conn.execute('UPDATE products SET stock = stock + ? WHERE id = ?', [it.quantity, it.productId]);
        await conn.execute('UPDATE orders SET status = ? WHERE id = ? AND user_id = ?', [status, id, userId]);
        await conn.commit();
      } catch (e) { await conn.rollback(); throw e; } finally { conn.release(); }
    } else {
      await q('UPDATE orders SET status = ? WHERE id = ? AND user_id = ?', [status, id, userId]);
    }
    return this.getOrderById(userId, id);
  },
};
