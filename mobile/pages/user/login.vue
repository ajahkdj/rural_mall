<template>
  <view class="page">
    <view class="brand">
      <text class="logo">🌾</text>
      <text class="title">乡村振兴助农商城</text>
      <text class="sub">原产地直发 · 助力乡村振兴</text>
    </view>

    <view class="form">
      <view class="field">
        <text class="label">账号</text>
        <input v-model="form.username" placeholder="请输入账号" />
      </view>
      <view class="field">
        <text class="label">密码</text>
        <input v-model="form.password" password placeholder="请输入密码" />
      </view>
      <button class="btn-primary login-btn" :loading="loading" @click="onLogin">登 录</button>
    </view>

    <view class="tips">
      <text>演示账号：admin / 123456（管理员）</text>
      <text>　　　　　user / 123456（普通用户）</text>
    </view>
  </view>
</template>

<script setup>
import { reactive, ref } from 'vue';
import { useUserStore } from '@/store/user';

const userStore = useUserStore();
const loading = ref(false);
const form = reactive({ username: 'user', password: '123456' });

async function onLogin() {
  if (!form.username || !form.password) {
    uni.showToast({ title: '请输入账号密码', icon: 'none' });
    return;
  }
  loading.value = true;
  try {
    await userStore.login({ username: form.username, password: form.password });
    uni.showToast({ title: '登录成功', icon: 'success' });
    setTimeout(() => uni.navigateBack({ fail: () => uni.switchTab({ url: '/pages/index/index' }) }), 700);
  } catch (e) { /* 请求层已提示 */ }
  finally { loading.value = false; }
}
</script>

<style scoped>
.page { padding: 80rpx 50rpx; }
.brand { display: flex; flex-direction: column; align-items: center; gap: 12rpx; margin-bottom: 60rpx; }
.logo { font-size: 110rpx; }
.title { font-size: 40rpx; font-weight: 700; color: #2e7d32; }
.sub { font-size: 24rpx; color: #90a4ae; }
.form { background: #fff; border-radius: 20rpx; padding: 40rpx; }
.field { display: flex; align-items: center; padding: 24rpx 0; border-bottom: 1rpx solid #f0f0f0; }
.label { width: 100rpx; color: #607d8b; font-size: 28rpx; }
.field input { flex: 1; font-size: 28rpx; }
.login-btn { margin-top: 50rpx; height: 88rpx; line-height: 88rpx; font-size: 30rpx; }
.tips { margin-top: 40rpx; text-align: center; font-size: 22rpx; color: #90a4ae; line-height: 1.8; }
</style>
