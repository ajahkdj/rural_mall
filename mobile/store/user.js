import { defineStore } from 'pinia';
import CryptoJS from 'crypto-js';
import { login as apiLogin } from '@/api/goods';

const SECRET_KEY = 'rural-mall-mobile-key';
const encrypt = (v) => CryptoJS.AES.encrypt(String(v), SECRET_KEY).toString();
const decrypt = (v) => {
  try { return CryptoJS.AES.decrypt(v, SECRET_KEY).toString(CryptoJS.enc.Utf8); }
  catch (e) { return ''; }
};

export const useUserStore = defineStore('user', {
  state: () => ({
    token: '',
    userInfo: null,
    loginTime: 0,
  }),
  getters: {
    isLogin: (s) => !!s.token,
    displayName: (s) => s.userInfo?.nickname || '游客',
  },
  actions: {
    async login(account) {
      const data = await apiLogin(account);
      this.token = data.token;
      this.userInfo = data.userInfo;
      this.loginTime = Date.now();
      // 明文 token 同步给 request 层读取（演示）；持久化落盘为密文
      uni.setStorageSync('rural-token', data.token);
      return data;
    },
    logout() {
      this.token = '';
      this.userInfo = null;
      this.loginTime = 0;
      uni.removeStorageSync('rural-token');
    },
    checkExpired() {
      if (!this.token || !this.loginTime) return true;
      if (Date.now() - this.loginTime > 2 * 60 * 60 * 1000) { this.logout(); return true; }
      return false;
    },
  },
  persist: {
    key: 'rural-user',
    paths: ['token', 'userInfo', 'loginTime'],
    serializer: {
      serialize: (state) => encrypt(JSON.stringify(state)),
      deserialize: (cipher) => {
        try { return JSON.parse(decrypt(cipher)); }
        catch (e) { return { token: '', userInfo: null, loginTime: 0 }; }
      },
    },
  },
});
