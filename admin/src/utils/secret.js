import CryptoJS from 'crypto-js';

// 前端加密只能提高门槛，不能替代 HTTPS 与服务端校验
const SECRET_KEY = 'rural-mall-admin-key';

export function encrypt(plain) {
  return CryptoJS.AES.encrypt(String(plain), SECRET_KEY).toString();
}

export function decrypt(cipher) {
  try {
    return CryptoJS.AES.decrypt(cipher, SECRET_KEY).toString(CryptoJS.enc.Utf8);
  } catch (e) {
    return '';
  }
}
