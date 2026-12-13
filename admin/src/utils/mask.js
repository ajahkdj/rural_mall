/** 手机号脱敏：保留前3后4 */
export function maskPhone(phone) {
  if (typeof phone !== 'string' || phone.length < 7) return phone || '';
  return phone.replace(/^(\d{3})\d{4}(\d{4})$/, '$1****$2');
}
