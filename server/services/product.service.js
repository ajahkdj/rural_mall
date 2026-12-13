'use strict';
const db = require('../db');
const { AppError } = require('../utils/response');

/** 商品列表（分页/搜索/分类/上下架） */
async function list(query, pagination) {
  const { keyword, categoryId, status } = query;
  const { page, size } = pagination;
  return db.getProducts({ keyword, categoryId, status, page, size });
}

/** 商品详情 */
async function detail(id) {
  const p = await db.getProductById(id);
  if (!p) throw new AppError(4004, '商品不存在', 404);
  return p;
}

/** 新增商品（管理员） */
async function create(data) {
  if (!data.name || !data.categoryId || data.price === undefined) {
    throw new AppError(400, '商品名、分类与价格为必填项');
  }
  if (Number(data.price) < 0 || !Number.isInteger(Number(data.stock)) || Number(data.stock) < 0) {
    throw new AppError(400, '价格与库存参数不合法');
  }
  return db.createProduct({
    name: String(data.name).trim(), categoryId: Number(data.categoryId),
    price: Number(data.price), stock: Number(data.stock || 0),
    unit: data.unit || '份', origin: data.origin || '', cover: data.cover || '',
    description: data.description || '', status: data.status ?? 1,
  });
}

/** 编辑商品（管理员） */
async function update(id, data) {
  const exist = await db.getProductById(id);
  if (!exist) throw new AppError(4004, '商品不存在', 404);
  const patch = {};
  ['name', 'categoryId', 'price', 'stock', 'unit', 'origin', 'cover', 'description', 'status'].forEach((k) => {
    if (data[k] !== undefined) patch[k] = data[k];
  });
  if (patch.price !== undefined) patch.price = Number(patch.price);
  if (patch.stock !== undefined) patch.stock = Number(patch.stock);
  if (patch.categoryId !== undefined) patch.categoryId = Number(patch.categoryId);
  return db.updateProduct(id, patch);
}

/** 删除商品（管理员） */
async function remove(id) {
  const ok = await db.deleteProduct(id);
  if (!ok) throw new AppError(4004, '商品不存在', 404);
  return null;
}

module.exports = { list, detail, create, update, remove };
