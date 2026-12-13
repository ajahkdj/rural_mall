'use strict';
const db = require('../db');
const { AppError } = require('../utils/response');
const { positiveInt } = require('../middlewares/validate');

async function list(userId) {
  const items = await db.getCart(userId);
  return items;
}

async function add(userId, productId, quantity) {
  const qty = positiveInt(quantity || 1, 'quantity');
  const product = await db.getProductById(productId);
  if (!product || product.status !== 1) throw new AppError(4004, '商品不存在或已下架', 404);
  if (product.stock < qty) throw new AppError(4006, '库存不足');
  return db.addToCart(userId, productId, qty);
}

async function updateItem(userId, itemId, { quantity, selected }) {
  const item = await db.getCartItemById(userId, itemId);
  if (!item) throw new AppError(4005, '购物车条目不存在', 404);
  if (quantity !== undefined) {
    const qty = positiveInt(quantity, 'quantity');
    const product = await db.getProductById(item.productId);
    if (product && product.stock < qty) throw new AppError(4006, '库存不足');
  }
  return db.updateCartItem(userId, itemId, { quantity, selected });
}

async function removeItem(userId, itemId) {
  const ok = await db.removeCartItem(userId, itemId);
  if (!ok) throw new AppError(4005, '购物车条目不存在', 404);
  return null;
}

module.exports = { list, add, updateItem, removeItem };
