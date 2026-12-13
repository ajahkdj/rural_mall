<template>
  <view class="page">
    <view class="header">
      <view class="avatar">{{ userStore.isLogin ? userStore.displayName.charAt(0) : '游' }}</view>
      <view class="info">
        <text class="name">{{ userStore.displayName }}</text>
        <text class="role">{{ userStore.isLogin ? (userStore.userInfo?.role === 'admin' ? '管理员' : '助农用户') : '未登录' }}</text>
      </view>
      <button v-if="!userStore.isLogin" class="login-btn" @click="goLogin">去登录</button>
    </view>

    <view class="menu card">
      <view class="menu-item" @click="goOrders">
        <text class="mi-icon">📋</text>
        <text class="mi-text">我的订单</text>
        <text class="mi-arrow">›</text>
      </view>
      <view class="menu-item" @click="goCart">
        <text class="mi-icon">🛒</text>
        <text class="mi-text">我的购物车</text>
        <text class="mi-arrow">›</text>
      </view>
      <view class="menu-item">
        <text class="mi-icon">🌱</text>
        <text class="mi-text">助农故事</text>
        <text class="mi-arrow">›</text>
      </view>
    </view>

    <view class="card about">
      <view class="section-title">关于本项目</view>
      <text class="about-text">乡村振兴助农商城 · 综合实战大作业</text>
      <text class="about-text">技术栈：Express + Vue3 + uni-app</text>
      <text class="about-text ai-tag">本应用图片素材由 AI 生成，仅用于教学演示</text>
    </view>

    <button v-if="userStore.isLogin" class="logout-btn" @click="onLogout">退出登录</button>
  </view>
</template>

<script setup>
import { useUserStore } from '@/store/user';

const userStore = useUserStore();

const goLogin = () => uni.navigateTo({ url: '/pages/user/login' });
const goOrders = () => {
  if (!userStore.isLogin) return uni.navigateTo({ url: '/pages/user/login' });
  uni.navigateTo({ url: '/pages/order/list' });
};
const goCart = () => uni.switchTab({ url: '/pages/cart/index' });

function onLogout() {
  uni.showModal({
    title: '提示', content: '确认退出登录？',
    success: (r) => {
      if (r.confirm) { userStore.logout(); uni.showToast({ title: '已退出' }); }
    },
  });
}
</script>

<style scoped>
.page { min-height: 100vh; }
.header { background: linear-gradient(135deg, #2e7d32, #66bb6a); padding: 60rpx 40rpx; display: flex; align-items: center; gap: 24rpx; }
.avatar { width: 120rpx; height: 120rpx; border-radius: 50%; background: rgba(255,255,255,.25); color: #fff; font-size: 48rpx; display: flex; align-items: center; justify-content: center; }
.info { flex: 1; display: flex; flex-direction: column; }
.name { color: #fff; font-size: 36rpx; font-weight: 700; }
.role { color: rgba(255,255,255,.85); font-size: 24rpx; margin-top: 8rpx; }
.login-btn { background: #fff; color: #2e7d32; font-size: 26rpx; border-radius: 40rpx; padding: 0 30rpx; height: 64rpx; line-height: 64rpx; }
.menu { margin-top: -30rpx; }
.menu-item { display: flex; align-items: center; padding: 28rpx 0; border-bottom: 1rpx solid #f0f0f0; }
.menu-item:last-child { border-bottom: none; }
.mi-icon { font-size: 36rpx; margin-right: 20rpx; }
.mi-text { flex: 1; font-size: 28rpx; }
.mi-arrow { color: #b0bec5; font-size: 36rpx; }
.section-title { font-size: 28rpx; font-weight: 700; margin-bottom: 16rpx; }
.about-text { display: block; font-size: 24rpx; color: #607d8b; line-height: 1.9; }
.ai-tag { color: #90a4ae; font-size: 22rpx; }
.logout-btn { margin: 40rpx; background: #fff; color: #e53935; border-radius: 44rpx; font-size: 28rpx; height: 88rpx; line-height: 88rpx; }
</style>
