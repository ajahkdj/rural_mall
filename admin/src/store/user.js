import { defineStore } from 'pinia';
import { login as apiLogin, getProfile } from '@/api/auth';
import { encrypt, decrypt } from '@/utils/secret';

const EXPIRE_MS = 2 * 60 * 60 * 1000; // 2 小时

export const useUserStore = defineStore('user', {
  state: () => ({
    token: '',
    userInfo: null,
    loginTime: 0,
    permissions: [], // 不持久化，每次刷新重新拉取
  }),
  getters: {
    isLogin: (s) => !!s.token,
    isAdmin: (s) => s.userInfo?.role === 'admin' || s.userInfo?.role === 'super',
    displayName: (s) => s.userInfo?.nickname || '游客',
  },
  actions: {
    async login(account) {
      const res = await apiLogin(account);
      this.token = res.data.token;
      this.userInfo = res.data.userInfo;
      this.loginTime = Date.now();
      this.permissions = this.isAdmin ? ['product:manage', 'order:manage'] : ['order:view'];
      return res;
    },
    async loadProfile() {
      if (!this.token) return;
      const res = await getProfile();
      this.userInfo = res.data;
    },
    logout() {
      this.token = '';
      this.userInfo = null;
      this.loginTime = 0;
      this.permissions = [];
    },
    hasPermission(code) {
      return this.permissions.includes(code);
    },
    checkExpired() {
      if (!this.token || !this.loginTime) return true;
      if (!this.token.startsWith('eyJ')) return true; // 格式非法
      if (Date.now() - this.loginTime > EXPIRE_MS) {
        this.logout();
        return true;
      }
      return false;
    },
  },
  // 只持久化 token / userInfo / loginTime，且整体 AES 加密落盘
  persist: {
    key: 'rural-user',
    paths: ['token', 'userInfo', 'loginTime'],
    serializer: {
      serialize: (state) => encrypt(JSON.stringify(state)),
      deserialize: (cipher) => {
        try {
          return JSON.parse(decrypt(cipher));
        } catch (e) {
          return { token: '', userInfo: null, loginTime: 0 };
        }
      },
    },
  },
});
