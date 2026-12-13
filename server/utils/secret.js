'use strict';
const CryptoJS = require('crypto-js');
const { cryptoSecret } = require('../config');

/**
 * AES 加密（演示用）。注意：前端/服务端加密只能提高门槛，
 * 不能替代 HTTPS 与服务端校验。
 */
function encrypt(plain) {
  return CryptoJS.AES.encrypt(String(plain), cryptoSecret).toString();
}

function decrypt(cipher) {
  try {
    return CryptoJS.AES.decrypt(cipher, cryptoSecret).toString(CryptoJS.enc.Utf8);
  } catch (e) {
    return '';
  }
}

module.exports = { encrypt, decrypt };
