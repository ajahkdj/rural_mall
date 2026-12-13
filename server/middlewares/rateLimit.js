'use strict';
const { rateLimit } = require('express-rate-limit');
const config = require('../config');

/** 全局接口限流：同一 IP 每分钟最多 N 次，超出返回 429 */
const limiter = rateLimit({
  windowMs: config.rateLimit.windowMs,
  limit: config.rateLimit.max,
  standardHeaders: 'draft-7',
  legacyHeaders: false,
  message: { code: 429, message: '请求过于频繁，请稍后再试', data: null },
});

module.exports = { limiter };
