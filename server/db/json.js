'use strict';
/**
 * JSON 内存数据库驱动（默认，零配置开箱即用）
 * 与 mysql.js 暴露完全一致的方法签名，业务层无需关心底层驱动。
 * 数据在进程内保存，重启后恢复为种子数据。
 */
const bcrypt = require('bcryptjs');
const { AppError } = require('../utils/response');

let SEQ = { users: 3, categories: 5, products: 12, cart: 1, orders: 1, items: 1 };
const next = (k) => ++SEQ[k];

// 种子数据：密码统一为 123456，运行时生成哈希避免硬编码错误
const PH = bcrypt.hashSync('123456', 10);
const db = {
  users: [
    { id: 1, username: 'admin', passwordHash: PH, nickname: '商城管理员', role: 'admin', phone: '13800138000' },
    { id: 2, username: 'user', passwordHash: PH, nickname: '助农用户', role: 'user', phone: '13900139000' },
  ],
  categories: [
    { id: 1, name: '新鲜水果', sort: 10, icon: '🍎' },
    { id: 2, name: '粮油米面', sort: 20, icon: '🌾' },
    { id: 3, name: '茶叶饮品', sort: 30, icon: '🍵' },
    { id: 4, name: '特色干货', sort: 40, icon: '🥜' },
    { id: 5, name: '有机蔬菜', sort: 50, icon: '🥬' },
  ],
  products: [
    { id: 1, name: '陕西洛川红富士苹果', categoryId: 1, price: 39.9, stock: 120, unit: '箱(5斤)', origin: '陕西洛川', cover: 'images/apple.svg', description: '脆甜多汁，日照充足，农家直发', status: 1 },
    { id: 2, name: '四川蒲江猕猴桃', categoryId: 1, price: 49.9, stock: 80, unit: '箱(12枚)', origin: '四川蒲江', cover: 'images/kiwi.svg', description: '果肉细嫩，酸甜适中，富含维C', status: 1 },
    { id: 3, name: '辽宁丹东草莓', categoryId: 1, price: 59.9, stock: 60, unit: '盒(2斤)', origin: '辽宁丹东', cover: 'images/strawberry.svg', description: '奶油草莓，香甜浓郁，现摘现发', status: 1 },
    { id: 4, name: '东北五常大米', categoryId: 2, price: 88, stock: 200, unit: '袋(10斤)', origin: '黑龙江五常', cover: 'images/rice.svg', description: '稻花香2号，颗粒饱满，香软可口', status: 1 },
    { id: 5, name: '河南石磨全麦面粉', categoryId: 2, price: 35, stock: 150, unit: '袋(5斤)', origin: '河南新乡', cover: 'images/flour.svg', description: '石磨工艺，保留麦香，无添加', status: 1 },
    { id: 6, name: '福建武夷岩茶', categoryId: 3, price: 128, stock: 90, unit: '盒', origin: '福建武夷山', cover: 'images/tea.svg', description: '大红袍，岩韵明显，手工烘焙', status: 1 },
    { id: 7, name: '云南普洱古树茶', categoryId: 3, price: 99, stock: 70, unit: '饼', origin: '云南西双版纳', cover: 'images/tea.svg', description: '古树春茶，陈香浓郁，越陈越香', status: 1 },
    { id: 8, name: '新疆和田红枣', categoryId: 4, price: 45, stock: 300, unit: '袋(2斤)', origin: '新疆和田', cover: 'images/date.svg', description: '皮薄肉厚，甘甜可口，自然晾晒', status: 1 },
    { id: 9, name: '东北黑木耳', categoryId: 4, price: 38, stock: 180, unit: '袋(500g)', origin: '黑龙江牡丹江', cover: 'images/mushroom.svg', description: '肉质肥厚，口感爽脆，山珍佳品', status: 1 },
    { id: 10, name: '山东寿光有机黄瓜', categoryId: 5, price: 19.9, stock: 250, unit: '箱(5斤)', origin: '山东寿光', cover: 'images/cucumber.svg', description: '有机种植，清脆爽口，绿色健康', status: 1 },
    { id: 11, name: '云南高山西兰花', categoryId: 5, price: 25, stock: 140, unit: '箱(4斤)', origin: '云南昆明', cover: 'images/broccoli.svg', description: '高山种植，花球紧实，营养丰富', status: 1 },
    { id: 12, name: '广西土蜂蜜', categoryId: 4, price: 68, stock: 100, unit: '瓶(500g)', origin: '广西桂林', cover: 'images/honey.svg', description: '土蜂酿制，自然成熟，回味甘甜', status: 1 },
  ],
  cart: [],
  orders: [],
  orderItems: [],
};

const clone = (o) => (o ? JSON.parse(JSON.stringify(o)) : o);

module.exports = {
  // ---- 用户 ----
  getUserByUsername(username) {
    return clone(db.users.find((u) => u.username === username));
  },
  getUserById(id) {
    return clone(db.users.find((u) => u.id === Number(id)));
  },
  createUser({ username, passwordHash, nickname, role = 'user', phone = '' }) {
    if (db.users.some((u) => u.username === username)) throw new AppError(4001, '用户名已存在');
    const user = { id: next('users'), username, passwordHash, nickname, role, phone };
    db.users.push(user);
    return clone(user);
  },

  // ---- 分类 ----
  getCategories() {
    return clone([...db.categories].sort((a, b) => a.sort - b.sort));
  },
  getCategoryById(id) {
    return clone(db.categories.find((c) => c.id === Number(id)));
  },

  // ---- 商品 ----
  getProducts({ keyword = '', categoryId, status, page = 1, size = 10 } = {}) {
    let list = db.products.filter((p) => {
      if (status !== undefined && p.status !== Number(status)) return false;
      if (categoryId && p.categoryId !== Number(categoryId)) return false;
      if (keyword && !p.name.includes(keyword) && !p.origin.includes(keyword)) return false;
      return true;
    });
    const total = list.length;
    const start = (page - 1) * size;
    list = list.slice(start, start + size).map((p) => ({
      ...clone(p),
      categoryName: (db.categories.find((c) => c.id === p.categoryId) || {}).name || '',
    }));
    return { list, total };
  },
  getProductById(id) {
    const p = db.products.find((x) => x.id === Number(id));
    if (!p) return undefined;
    return { ...clone(p), categoryName: (db.categories.find((c) => c.id === p.categoryId) || {}).name || '' };
  },
  createProduct(data) {
    const p = { id: next('products'), status: 1, ...data };
    db.products.unshift(p);
    return clone(p);
  },
  updateProduct(id, data) {
    const idx = db.products.findIndex((x) => x.id === Number(id));
    if (idx < 0) return undefined;
    db.products[idx] = { ...db.products[idx], ...data, id: Number(id) };
    return clone(db.products[idx]);
  },
  deleteProduct(id) {
    const idx = db.products.findIndex((x) => x.id === Number(id));
    if (idx < 0) return false;
    db.products.splice(idx, 1);
    db.cart = db.cart.filter((c) => c.productId !== Number(id));
    return true;
  },
  adjustStock(id, delta) {
    const p = db.products.find((x) => x.id === Number(id));
    if (!p) throw new AppError(4004, '商品不存在');
    if (p.stock + delta < 0) throw new AppError(4006, '库存不足');
    p.stock += delta;
    return p.stock;
  },

  // ---- 购物车 ----
  getCart(userId) {
    return clone(
      db.cart
        .filter((c) => c.userId === Number(userId))
        .map((c) => {
          const p = db.products.find((x) => x.id === c.productId) || {};
          return { ...clone(c), name: p.name, price: p.price, cover: p.cover, stock: p.stock, unit: p.unit };
        })
    );
  },
  getCartItem(userId, productId) {
    return clone(db.cart.find((c) => c.userId === Number(userId) && c.productId === Number(productId)));
  },
  getCartItemById(userId, itemId) {
    return clone(db.cart.find((c) => c.userId === Number(userId) && c.id === Number(itemId)));
  },
  addToCart(userId, productId, quantity) {
    const exist = db.cart.find((c) => c.userId === Number(userId) && c.productId === Number(productId));
    if (exist) {
      exist.quantity += quantity;
      return clone(exist);
    }
    const item = { id: next('cart'), userId: Number(userId), productId: Number(productId), quantity, selected: 1 };
    db.cart.push(item);
    return clone(item);
  },
  updateCartItem(userId, itemId, { quantity, selected }) {
    const item = db.cart.find((c) => c.userId === Number(userId) && c.id === Number(itemId));
    if (!item) return undefined;
    if (quantity !== undefined) item.quantity = quantity;
    if (selected !== undefined) item.selected = selected ? 1 : 0;
    return clone(item);
  },
  removeCartItem(userId, itemId) {
    const idx = db.cart.findIndex((c) => c.userId === Number(userId) && c.id === Number(itemId));
    if (idx < 0) return false;
    db.cart.splice(idx, 1);
    return true;
  },

  // ---- 订单 ----
  createOrder({ userId, orderNo, totalAmount, items, receiver, phone, address }) {
    const order = {
      id: next('orders'), orderNo, userId: Number(userId), totalAmount,
      status: 'pending', receiver, phone, address, createdAt: new Date().toISOString(),
    };
    db.orders.push(order);
    const savedItems = items.map((it) => ({
      id: next('items'), orderId: order.id, productId: it.productId,
      productName: it.name, price: it.price, quantity: it.quantity,
    }));
    db.orderItems.push(...savedItems);
    // 移除已下单的购物车条目
    const ids = items.map((it) => it.cartId).filter(Boolean);
    db.cart = db.cart.filter((c) => !ids.includes(c.id));
    return { ...clone(order), items: clone(savedItems) };
  },
  getOrders(userId, { page = 1, size = 10 } = {}) {
    let list = db.orders.filter((o) => o.userId === Number(userId));
    list = list.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
    const total = list.length;
    const paged = list.slice((page - 1) * size, page * size).map((o) => ({
      ...clone(o),
      items: clone(db.orderItems.filter((it) => it.orderId === o.id)),
    }));
    return { list: paged, total };
  },
  getOrderById(userId, id) {
    const o = db.orders.find((x) => x.id === Number(id) && x.userId === Number(userId));
    if (!o) return undefined;
    return { ...clone(o), items: clone(db.orderItems.filter((it) => it.orderId === o.id)) };
  },
  updateOrderStatus(userId, id, status) {
    const o = db.orders.find((x) => x.id === Number(id) && x.userId === Number(userId));
    if (!o) return undefined;
    if (status === 'cancelled' && o.status === 'pending') {
      o.items.forEach((it) => {
        const p = db.products.find((x) => x.id === it.productId);
        if (p) p.stock += it.quantity; // 取消订单归还库存
      });
    }
    o.status = status;
    return clone(o);
  },
};
