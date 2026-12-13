'use strict';
const jwt = require('jsonwebtoken');
const { jwt: jwtCfg } = require('../config');
const { AppError } = require('../utils/response');

/** JWT 认证：解析 Bearer token，挂载 req.user */
function auth(req, res, next) {
  try {
    const header = req.headers.authorization || '';
    const token = header.startsWith('Bearer ') ? header.slice(7) : '';
    if (!token) throw new AppError(401, '请先登录', 401);
    const payload = jwt.verify(token, jwtCfg.secret);
    req.user = { id: payload.id, username: payload.username, role: payload.role };
    next();
  } catch (e) {
    if (e instanceof AppError) return next(e);
    next(new AppError(401, '登录已过期或无效，请重新登录', 401));
  }
}

/** 角色守卫：仅允许指定角色访问 */
function requireRole(...roles) {
  return (req, res, next) => {
    if (!req.user || !roles.includes(req.user.role)) {
      return next(new AppError(403, '无权限执行此操作', 403));
    }
    next();
  };
}

module.exports = { auth, requireRole };
