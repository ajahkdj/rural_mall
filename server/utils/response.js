'use strict';

/** 统一成功响应 { code, message, data, total } */
function success(res, data, message = 'ok', total) {
  const payload = { code: 200, message, data };
  if (total !== undefined) payload.total = total;
  return res.json(payload);
}

/** 统一失败响应 */
function fail(res, code, message, httpStatus = 200) {
  return res.status(httpStatus).json({ code, message, data: null });
}

/** 业务异常类：携带业务 code 与 HTTP 状态 */
class AppError extends Error {
  constructor(code, message, httpStatus = 200) {
    super(message);
    this.code = code;
    this.httpStatus = httpStatus;
  }
}

module.exports = { success, fail, AppError };
