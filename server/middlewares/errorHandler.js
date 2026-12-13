'use strict';
const { AppError } = require('../utils/response');

/** 统一错误处理：错误信息不外泄，生产环境不返回堆栈 */
function errorHandler(err, req, res, next) { // eslint-disable-line no-unused-vars
  if (err instanceof AppError) {
    return res.status(err.httpStatus || 200).json({
      code: err.code, message: err.message, data: null,
    });
  }
  // 参数化查询/校验等未知错误：对外只返回安全提示，内部打印便于排查
  console.error('[error]', err && err.message);
  return res.status(500).json({ code: 500, message: '服务器开小差了，请稍后重试', data: null });
}

module.exports = { errorHandler };
