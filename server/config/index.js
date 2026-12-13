'use strict';
require('dotenv').config();

module.exports = {
  port: Number(process.env.PORT) || 3000,
  dbDriver: process.env.DB_DRIVER || 'json',
  db: {
    host: process.env.DB_HOST || 'localhost',
    port: Number(process.env.DB_PORT) || 3306,
    user: process.env.DB_USER || 'root',
    password: process.env.DB_PASSWORD || '123456',
    database: process.env.DB_NAME || '助农商城',
  },
  jwt: {
    secret: process.env.JWT_SECRET || 'rural-mall-demo-secret-2026',
    expiresIn: process.env.JWT_EXPIRES_IN || '2h',
  },
  cryptoSecret: process.env.CRYPTO_SECRET || 'rural-mall-crypto-key',
  // 分页上限：防止一次性拉取过多数据
  maxPageSize: 50,
  // 限流：同一 IP 每分钟最多 120 次请求
  rateLimit: { windowMs: 60 * 1000, max: 120 },
};
