import axios from 'axios';
import { ElMessage } from 'element-plus';
import router from '@/router';
import { useUserStore } from '@/store/user';

const request = axios.create({
  baseURL: '/api',
  timeout: 10000,
});

// 请求拦截：自动携带 token（token 由 user store 加密持久化，读取时自动解密）
request.interceptors.request.use((config) => {
  const token = useUserStore().token;
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

// 响应拦截：统一拆壳与错误处理
request.interceptors.response.use(
  (response) => {
    const res = response.data;
    if (res.code === 200) return res;
    // 业务错误码非 200：提示并返回 rejected
    ElMessage.error(res.message || '请求失败');
    return Promise.reject(res);
  },
  (error) => {
    const status = error.response?.status;
    const data = error.response?.data;
    if (status === 401) {
      ElMessage.error('登录已过期，请重新登录');
      useUserStore().logout();
      router.push('/login');
    } else if (status === 429) {
      ElMessage.error('请求过于频繁，请稍后再试');
    } else {
      ElMessage.error(data?.message || '网络异常，请稍后重试');
    }
    return Promise.reject(error);
  }
);

export default request;
