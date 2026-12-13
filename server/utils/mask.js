'use strict';

/** 手机号脱敏：保留前3后4，中间 **** */
function maskPhone(phone) {
  if (typeof phone !== 'string' || phone.length < 7) return phone || '';
  return phone.replace(/^(\d{3})\d{4}(\d{4})$/, '$1****$2');
}

/** 姓名脱敏：保留姓，其余 * */
function maskName(name) {
  if (typeof name !== 'string' || !name) return '';
  if (name.length === 1) return name;
  return name[0] + '*'.repeat(name.length - 1);
}

/** 地址脱敏：只保留省市，隐藏详细门牌 */
function maskAddress(address) {
  if (typeof address !== 'string' || !address) return '';
  return address.replace(/(.{0,6}).*/, '$1***');
}

module.exports = { maskPhone, maskName, maskAddress };
