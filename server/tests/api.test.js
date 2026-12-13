import { describe, it, expect, beforeAll } from 'vitest';
import request from 'supertest';

process.env.DB_DRIVER = 'json';
const app = require('../app');

let adminToken = '';
let userToken = '';

beforeAll(async () => {
  const a = await request(app).post('/api/auth/login').send({ username: 'admin', password: '123456' });
  adminToken = a.body.data.token;
  const u = await request(app).post('/api/auth/login').send({ username: 'user', password: '123456' });
  userToken = u.body.data.token;
});

describe('健康检查', () => {
  it('GET /api/health 返回 200', async () => {
    const res = await request(app).get('/api/health');
    expect(res.body.code).toBe(200);
    expect(res.body.data.status).toBe('up');
  });
});

describe('认证', () => {
  it('正确账号密码登录成功', async () => {
    const res = await request(app).post('/api/auth/login').send({ username: 'admin', password: '123456' });
    expect(res.body.code).toBe(200);
    expect(res.body.data.token).toBeTruthy();
    expect(res.body.data.userInfo.phone).toContain('****');
  });
  it('错误密码登录失败', async () => {
    const res = await request(app).post('/api/auth/login').send({ username: 'admin', password: 'wrong' });
    expect(res.body.code).toBe(4002);
  });
  it('缺少参数返回 400', async () => {
    const res = await request(app).post('/api/auth/login').send({ username: 'admin' });
    expect(res.body.code).toBe(400);
  });
});

describe('商品', () => {
  it('列表分页返回 total', async () => {
    const res = await request(app).get('/api/products?page=1&size=3');
    expect(res.body.code).toBe(200);
    expect(res.body.data.length).toBe(3);
    expect(res.body.total).toBe(12);
  });
  it('size 超过 50 被限制', async () => {
    const res = await request(app).get('/api/products?page=1&size=999');
    expect(res.body.data.length).toBeLessThanOrEqual(50);
  });
  it('关键字搜索生效', async () => {
    const res = await request(app).get('/api/products?keyword=苹果');
    expect(res.body.data.every((p) => p.name.includes('苹果') || p.origin.includes('苹果'))).toBe(true);
  });
  it('商品详情返回单条', async () => {
    const res = await request(app).get('/api/products/1');
    expect(res.body.data.id).toBe(1);
  });
  it('未登录不能新增商品', async () => {
    const res = await request(app).post('/api/products').send({ name: 'x', categoryId: 1, price: 1 });
    expect(res.body.code).toBe(401);
  });
  it('普通用户不能新增商品（越权拦截）', async () => {
    const res = await request(app).post('/api/products')
      .set('Authorization', `Bearer ${userToken}`)
      .send({ name: '测试商品', categoryId: 1, price: 10, stock: 10 });
    expect(res.body.code).toBe(403);
  });
  it('管理员可新增商品', async () => {
    const res = await request(app).post('/api/products')
      .set('Authorization', `Bearer ${adminToken}`)
      .send({ name: '测试新增商品', categoryId: 1, price: 10, stock: 10 });
    expect(res.body.code).toBe(200);
  });
});

describe('购物车与订单', () => {
  it('未登录访问购物车返回 401', async () => {
    const res = await request(app).get('/api/cart');
    expect(res.body.code).toBe(401);
  });
  it('加入购物车成功', async () => {
    const res = await request(app).post('/api/cart')
      .set('Authorization', `Bearer ${userToken}`)
      .send({ productId: 2, quantity: 1 });
    expect(res.body.code).toBe(200);
  });
  it('超过库存加入购物车被拦截', async () => {
    const res = await request(app).post('/api/cart')
      .set('Authorization', `Bearer ${userToken}`)
      .send({ productId: 3, quantity: 999999 });
    expect(res.body.code).toBe(4006);
  });
  it('正常下单成功并生成订单号', async () => {
    // 自包含：先加购指定商品，再按该条目下单
    await request(app).post('/api/cart')
      .set('Authorization', `Bearer ${userToken}`)
      .send({ productId: 5, quantity: 1 });
    const cart = await request(app).get('/api/cart').set('Authorization', `Bearer ${userToken}`);
    const target = cart.body.data.find((c) => c.productId === 5);
    const res = await request(app).post('/api/orders')
      .set('Authorization', `Bearer ${userToken}`)
      .send({ receiver: '张三', phone: '13800000000', address: '测试地址', cartIds: [target.id] });
    expect(res.body.code).toBe(200);
    expect(res.body.data.orderNo).toMatch(/^ORD/);
  });
  it('订单列表可查询', async () => {
    const res = await request(app).get('/api/orders').set('Authorization', `Bearer ${userToken}`);
    expect(res.body.code).toBe(200);
    expect(Array.isArray(res.body.data)).toBe(true);
  });
  it('缺少收货信息下单返回 400', async () => {
    const res = await request(app).post('/api/orders')
      .set('Authorization', `Bearer ${userToken}`)
      .send({ receiver: '张三' });
    expect(res.body.code).toBe(400);
  });
});
