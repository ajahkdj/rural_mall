'use strict';
const config = require('../config');

/** 根据 DB_DRIVER 选择数据驱动，业务层只依赖此统一接口 */
const driver = config.dbDriver === 'mysql' ? require('./mysql') : require('./json');

module.exports = driver;
