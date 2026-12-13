'use strict';
/**
 * 控制器层：解析请求 -> 调用 service -> 统一响应。
 * 所有异步错误通过 next(err) 交给 errorHandler，避免重复 try/catch。
 */
const authSvc = require('../services/auth.service');
const productSvc = require('../services/product.service');
const categorySvc = require('../services/category.service');
const cartSvc = require('../services/cart.service');
const orderSvc = require('../services/order.service');
const { success } = require('../utils/response');

const wrap = (fn) => (req, res, next) => Promise.resolve(fn(req, res, next)).catch(next);

module.exports = {
  health: (req, res) => success(res, { status: 'up', time: new Date().toISOString() }, '服务正常'),

  login: wrap(async (req, res) => {
    const data = await authSvc.login(req.body.username, req.body.password);
    success(res, data, '登录成功');
  }),
  register: wrap(async (req, res) => {
    const data = await authSvc.register(req.body);
    success(res, data, '注册成功');
  }),
  profile: wrap(async (req, res) => {
    success(res, await authSvc.profile(req.user.id));
  }),

  productList: wrap(async (req, res) => {
    const { list, total } = await productSvc.list(req.query, req.pagination);
    success(res, list, 'ok', total);
  }),
  productDetail: wrap(async (req, res) => {
    success(res, await productSvc.detail(req.params.id));
  }),
  productCreate: wrap(async (req, res) => {
    success(res, await productSvc.create(req.body), '新增成功');
  }),
  productUpdate: wrap(async (req, res) => {
    success(res, await productSvc.update(req.params.id, req.body), '更新成功');
  }),
  productDelete: wrap(async (req, res) => {
    await productSvc.remove(req.params.id);
    success(res, null, '删除成功');
  }),

  categoryList: wrap(async (req, res) => {
    success(res, await categorySvc.list());
  }),

  cartList: wrap(async (req, res) => {
    success(res, await cartSvc.list(req.user.id));
  }),
  cartAdd: wrap(async (req, res) => {
    success(res, await cartSvc.add(req.user.id, req.body.productId, req.body.quantity), '已加入购物车');
  }),
  cartUpdate: wrap(async (req, res) => {
    success(res, await cartSvc.updateItem(req.user.id, req.params.id, req.body), '更新成功');
  }),
  cartRemove: wrap(async (req, res) => {
    await cartSvc.removeItem(req.user.id, req.params.id);
    success(res, null, '已移除');
  }),

  orderCreate: wrap(async (req, res) => {
    success(res, await orderSvc.create(req.user.id, req.body), '下单成功');
  }),
  orderList: wrap(async (req, res) => {
    const { list, total } = await orderSvc.list(req.user.id, req.pagination);
    success(res, list, 'ok', total);
  }),
  orderDetail: wrap(async (req, res) => {
    success(res, await orderSvc.detail(req.user.id, req.params.id));
  }),
  orderCancel: wrap(async (req, res) => {
    success(res, await orderSvc.cancel(req.user.id, req.params.id), '订单已取消');
  }),
};
