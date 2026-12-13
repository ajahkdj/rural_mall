'use strict';
const express = require('express');
const router = express.Router();
const ctrl = require('../controllers');
const { auth, requireRole } = require('../middlewares/auth');
const { pagination, required } = require('../middlewares/validate');

// 健康检查
router.get('/health', ctrl.health);

// 认证
router.post('/auth/login', required('username', 'password'), ctrl.login);
router.post('/auth/register', ctrl.register);
router.get('/auth/profile', auth, ctrl.profile);

// 商品
router.get('/products', pagination, ctrl.productList);
router.get('/products/:id', ctrl.productDetail);
router.post('/products', auth, requireRole('admin'), ctrl.productCreate);
router.put('/products/:id', auth, requireRole('admin'), ctrl.productUpdate);
router.delete('/products/:id', auth, requireRole('admin'), ctrl.productDelete);

// 分类
router.get('/categories', ctrl.categoryList);

// 购物车（需登录）
router.get('/cart', auth, ctrl.cartList);
router.post('/cart', auth, required('productId'), ctrl.cartAdd);
router.put('/cart/:id', auth, ctrl.cartUpdate);
router.delete('/cart/:id', auth, ctrl.cartRemove);

// 订单（需登录）
router.post('/orders', auth, required('receiver', 'phone', 'address'), ctrl.orderCreate);
router.get('/orders', auth, pagination, ctrl.orderList);
router.get('/orders/:id', auth, ctrl.orderDetail);
router.put('/orders/:id/cancel', auth, ctrl.orderCancel);

module.exports = router;
