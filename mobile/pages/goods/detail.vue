<template>
  <view class="page" v-if="goods.id">
    <image class="cover" :src="'/static/' + goods.cover" mode="aspectFill" />
    <view class="card info-card">
      <view class="name">{{ goods.name }}</view>
      <view class="price-row">
        <text class="price">¥{{ Number(goods.price).toFixed(2) }}</text>
        <text class="unit">/{{ goods.unit }}</text>
        <text class="stock">库存 {{ goods.stock }}</text>
      </view>
      <view class="meta">📍 产地：{{ goods.origin }}</view>
      <view class="meta">🏷️ 分类：{{ goods.categoryName }}</view>
      <view class="desc">{{ goods.description }}</view>
      <view class="ai-tag">图片素材由 AI 生成</view>
    </view>

    <view class="card">
      <view class="section-title">购买数量</view>
      <view class="qty-row">
        <view class="stepper">
          <text class="step-btn" @click="minus">－</text>
          <text class="step-num">{{ quantity }}</text>
          <text class="step-btn" @click="plus">＋</text>
        </view>
      </view>
    </view>

    <!-- 底部操作栏 -->
    <view class="bottom-bar">
      <view class="cart-icon" @click="goCart">
        🛒<text class="badge" v-if="cartCount">{{ cartCount }}</text>
      </view>
      <button class="btn-cart" @click="onAddCart">加入购物车</button>
      <button class="btn-buy" @click="onBuyNow">立即购买</button>
    </view>
  </view>
</template>

<script setup>
import { ref } from 'vue';
import { onLoad } from '@dcloudio/uni-app';
import { getProduct, addToCart, getCart } from '@/api/goods';
import { useUserStore } from '@/store/user';

const goods = ref({});
const quantity = ref(1);
const cartCount = ref(0);
const userStore = useUserStore();

onLoad(async (options) => {
  goods.value = await getProduct(options.id);
  refreshCartCount();
});

async function refreshCartCount() {
  if (!userStore.isLogin) return;
  try { const list = await getCart(); cartCount.value = list.length; } catch (e) { /* ignore */ }
}

function minus() { if (quantity.value > 1) quantity.value--; }
function plus() { if (quantity.value < goods.value.stock) quantity.value++; }

function needLogin() {
  if (!userStore.isLogin) {
    uni.navigateTo({ url: '/pages/user/login' });
    return true;
  }
  return false;
}

async function onAddCart() {
  if (needLogin()) return;
  await addToCart({ productId: goods.value.id, quantity: quantity.value });
  uni.showToast({ title: '已加入购物车', icon: 'success' });
  refreshCartCount();
}

function onBuyNow() {
  if (needLogin()) return;
  uni.navigateTo({ url: `/pages/order/confirm?productId=${goods.value.id}&quantity=${quantity.value}` });
}

const goCart = () => uni.switchTab({ url: '/pages/cart/index' });
</script>

<style scoped>
.page { padding-bottom: 140rpx; }
.cover { width: 750rpx; height: 500rpx; background: #f5f7f5; }
.info-card .name { font-size: 36rpx; font-weight: 700; }
.price-row { display: flex; align-items: baseline; gap: 12rpx; margin: 20rpx 0; }
.price { font-size: 48rpx; }
.unit { color: #90a4ae; font-size: 24rpx; }
.stock { margin-left: auto; color: #90a4ae; font-size: 24rpx; }
.meta { color: #607d8b; font-size: 26rpx; margin: 10rpx 0; }
.desc { margin-top: 20rpx; color: #455a64; font-size: 26rpx; line-height: 1.6; }
.ai-tag { margin-top: 20rpx; font-size: 20rpx; color: #90a4ae; border: 1rpx dashed #cfd8dc; display: inline-block; padding: 6rpx 16rpx; border-radius: 20rpx; }
.section-title { font-size: 30rpx; font-weight: 600; margin-bottom: 20rpx; }
.stepper { display: inline-flex; align-items: center; border: 1rpx solid #e0e0e0; border-radius: 10rpx; }
.step-btn { width: 64rpx; height: 64rpx; line-height: 64rpx; text-align: center; font-size: 32rpx; }
.step-num { width: 80rpx; text-align: center; font-size: 30rpx; }
.bottom-bar { position: fixed; left: 0; right: 0; bottom: 0; height: 110rpx; background: #fff; display: flex; align-items: center; padding: 0 20rpx; gap: 16rpx; box-shadow: 0 -2rpx 10rpx rgba(0,0,0,.06); }
.cart-icon { font-size: 44rpx; position: relative; padding: 0 10rpx; }
.badge { position: absolute; top: -6rpx; right: -6rpx; background: #e53935; color: #fff; font-size: 18rpx; border-radius: 20rpx; padding: 0 8rpx; }
.btn-cart { flex: 1; height: 80rpx; line-height: 80rpx; background: #ffb74d; color: #fff; border-radius: 40rpx; font-size: 28rpx; }
.btn-buy { flex: 1; height: 80rpx; line-height: 80rpx; background: #2e7d32; color: #fff; border-radius: 40rpx; font-size: 28rpx; }
</style>
