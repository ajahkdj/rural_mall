/**
 * uni.request 封装：条件编译 baseURL + 请求/响应拦截
 * - 请求拦截：自动携带 Bearer token、显示 loading
 * - 响应拦截：code=200 只返回 data；401 清登录态跳登录；429 限流提示
 */

// 条件编译：H5 走代理相对路径，其他端用绝对地址
// #ifdef H5
const BASE_URL = '/api';
// #endif
// #ifndef H5
const BASE_URL = 'http://localhost:3000/api';
// #endif

function getToken() {
  try {
    return uni.getStorageSync('rural-token') || '';
  } catch (e) {
    return '';
  }
}

function request(options = {}) {
  const { url, method = 'GET', data, loading = false, timeout = 10000 } = options;

  if (loading) uni.showLoading({ title: '加载中', mask: true });

  return new Promise((resolve, reject) => {
    uni.request({
      url: BASE_URL + url,
      method,
      data,
      timeout,
      header: {
        'Content-Type': 'application/json',
        Authorization: getToken() ? `Bearer ${getToken()}` : '',
      },
      success: (res) => {
        const body = res.data || {};
        if (res.statusCode === 200 && body.code === 200) {
          // 列表接口带 total，统一返回 { list, total }；其余返回 data
          if (body.total !== undefined) resolve({ list: body.data, total: body.total });
          else resolve(body.data);
        } else if (res.statusCode === 401 || body.code === 401) {
          uni.removeStorageSync('rural-token');
          uni.removeStorageSync('rural-user');
          uni.showToast({ icon: 'none', title: '请先登录' });
          setTimeout(() => uni.navigateTo({ url: '/pages/user/login' }), 800);
          reject(body);
        } else if (res.statusCode === 429 || body.code === 429) {
          uni.showToast({ icon: 'none', title: '请求过于频繁' });
          reject(body);
        } else {
          uni.showToast({ icon: 'none', title: body.message || '请求失败' });
          reject(body);
        }
      },
      fail: (err) => {
        uni.showToast({ icon: 'none', title: '网络异常，请稍后重试' });
        reject(err);
      },
      complete: () => {
        if (loading) uni.hideLoading();
      },
    });
  });
}

export const get = (url, data, opts) => request({ ...opts, url, method: 'GET', data });
export const post = (url, data, opts) => request({ ...opts, url, method: 'POST', data });
export const put = (url, data, opts) => request({ ...opts, url, method: 'PUT', data });
export const del = (url, data, opts) => request({ ...opts, url, method: 'DELETE', data });

export default request;
