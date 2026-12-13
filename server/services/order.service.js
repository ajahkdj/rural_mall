'use strict';
const db = require('../db');
const { AppError } = require('../utils/response');

/** 生成订单号：ORD + 时间戳 + 4位随机数 */
function genOrderNo() {
  const ts = Date.now().toString().slice(-10);
  const rand = Math.floor(1000 + Math.random() * 9000);
  return `ORD${ts}${rand}`;
}

/**
 * 提交订单：从购物车勾选条目生成订单，校验并扣减库存。
 * 事务性在 MySQL 驱动中由连接事务保证；JSON 驱动为内存原子操作。
 */
async function create(userId, { receiver, phone, address, cartIds }) {
  const cart = await db.getCart(userId);
  let items = cart.filter((c) => c.selected);
  if (Array.isArray(cartIds) && cartIds.length) {
    const idset = cartIds.map(Number);
    items = items.filter((c) => idset.includes(c.id));
  }
  if (!items.length) throw new AppError(4007, '请先勾选要下单的商品');
  if (!receiver || !phone || !address) throw new AppError(400, '收货人、手机号与地址为必填项');

  // 校验库存
  for (const it of items) {
    if (it.quantity > it.stock) throw new AppError(4006, `「${it.name}」库存不足`);
  }
  const totalAmount = Number(items.reduce((sum, it) => sum + it.price * it.quantity, 0).toFixed(2));
  const payloadItems = items.map((it) => ({
    cartId: it.id, productId: it.productId, name: it.name, price: it.price, quantity: it.quantity,
  }));
  const order = await db.createOrder({
    userId, orderNo: genOrderNo(), totalAmount, items: payloadItems, receiver, phone, address,
  });
  // 扣减库存（JSON 驱动需要显式扣减；MySQL 驱动已在事务中扣减，避免重复）
  if (require('../config').dbDriver !== 'mysql') {
    for (const it of payloadItems) await db.adjustStock(it.productId, -it.quantity);
  }
  return order;
}

async function list(userId, pagination) {
  return db.getOrders(userId, pagination);
}

async function detail(userId, id) {
  const o = await db.getOrderById(userId, id);
  if (!o) throw new AppError(4008, '订单不存在', 404);
  return o;
}

async function cancel(userId, id) {
  const o = await db.getOrderById(userId, id);
  if (!o) throw new AppError(4008, '订单不存在', 404);
  if (o.status !== 'pending') throw new AppError(4009, '当前订单状态不可取消');
  return db.updateOrderStatus(userId, id, 'cancelled');
}

module.exports = { create, list, detail, cancel };
