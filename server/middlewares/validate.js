'use strict';
const { AppError } = require('../utils/response');
const config = require('../config');

/** 规范化分页参数：page>=1，1<=size<=上限（防止分页参数越界） */
function pagination(req, res, next) {
  let page = parseInt(req.query.page, 10);
  let size = parseInt(req.query.size, 10);
  page = Number.isFinite(page) && page >= 1 ? page : 1;
  size = Number.isFinite(size) && size >= 1 ? size : 10;
  if (size > config.maxPageSize) size = config.maxPageSize;
  req.pagination = { page, size };
  next();
}

/** 必填字段校验工厂 */
function required(...fields) {
  return (req, res, next) => {
    const source = { ...req.body, ...req.params };
    for (const f of fields) {
      const v = source[f];
      if (v === undefined || v === null || (typeof v === 'string' && !v.trim())) {
        return next(new AppError(400, `缺少必填参数：${f}`));
      }
    }
    next();
  };
}

/** 正整数校验 */
function positiveInt(value, name) {
  const n = Number(value);
  if (!Number.isInteger(n) || n <= 0) throw new AppError(400, `${name} 必须为正整数`);
  return n;
}

module.exports = { pagination, required, positiveInt };
