'use strict';
const db = require('../db');

async function list() {
  return db.getCategories();
}

module.exports = { list };
