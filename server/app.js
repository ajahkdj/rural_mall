'use strict';
const express = require('express');
const cors = require('cors');
const config = require('./config');
const routes = require('./routes');
const { limiter } = require('./middlewares/rateLimit');
const { errorHandler } = require('./middlewares/errorHandler');

const app = express();

// 中间件
app.use(cors({ origin: ['http://localhost:5173', 'http://localhost:8080'], credentials: true }));
app.use(express.json({ limit: '1mb' }));
app.use(express.urlencoded({ extended: true }));
app.use('/api', limiter);      // 接口限流
app.use('/api', routes);       // 业务路由

// 404
app.use((req, res) => res.status(404).json({ code: 404, message: '接口不存在', data: null }));
// 统一错误处理（必须最后挂载）
app.use(errorHandler);

if (require.main === module) {
  app.listen(config.port, () => {
    console.log(`[助农商城后端] 已启动: http://localhost:${config.port}`);
    console.log(`[数据驱动] ${config.dbDriver === 'mysql' ? 'MySQL' : 'JSON 内存库（演示）'}`);
  });
}

module.exports = app;
