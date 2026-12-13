<template>
  <view class="page">
    <view v-if="!userStore.isLogin" class="login-tip">
      <text style="font-size:80rpx">🛒</text>
      <text>登录后可查看购物车</text>
      <button class="btn-primary login-btn" @click="goLogin">去登录</button>
    </view>

    <template v-else>
      <view class="cart-list">
        <view class="cart-item" v-for="item in cart" :key="item.id">
          <view class="check" :class="{ checked: item.selected }" @click="toggle(item)">✓</view>
          <image class="thumb" :src="'/static/' + item.cover" mode="aspectFill" />
          <view class="item-info">
            <view class="item-name">{{ item.name }}</view>
            <view class="item-unit muted">{{ item.unit }}</view>
            <view class="item-bottom">
              <text class="price">¥{{ Number(item.price).toFixed(2) }}</text>
              <view class="stepper">
                <text class="step-btn" @click="changeQty(item, -1)">－</text>
                <text class="step-num">{{ item.quantity }}</text>
                <text class="step-btn" @click="changeQty(item, 1)">＋</text>
              </view>
            </view>
          </view>
          <text class="del" @click="remove(item)">✕</text>
        </view>
        <view class="empty" v-if="!cart.length">
          <text style="font-size:80rpx">🌾</text>
          <text>购物车还是空的，去逛逛吧</text>
        </view>
      </view>

      <view class="bottom-bar" v-if="cart.length">
        <view class="select-all" @click="toggleAll">
          <view class="check" :class="{ checked: allChecked }">✓</view>
          <text>全选</text>
        </view>
        <view class="total">
          合计：<text class="price">¥{{ totalAmount.toFixed(2) }}</text>
        </view>
        <button class="btn-primary checkout" @click="onCheckout">结算({{ checkedCount }})</button>
      </view>
    </template>
  </view>
</template>

<script setup>
import { ref, computed, onMounted } from 'vue';
import { onShow } from '@dcloudio/uni-app';
import { getCart, updateCart, removeCart } from '@/api/goods';
import { useUserStore } from '@/store/user';

const userStore = useUserStore();
const cart = ref([]);

const allChecked = computed(() => cart.value.length > 0 && cart.value.every((i) => i.selected));
const checkedCount = computed(() => cart.value.filter((i) => i.selected).length);
const totalAmount = computed(() =>
  cart.value.filter((i) => i.selected).reduce((s, i) => s + i.price * i.quantity, 0)
);

async function load() {
  if (!userStore.isLogin) return;
  cart.value = await getCart();
}

async function toggle(item) {
  await updateCart(item.id, { selected: item.selected ? 0 : 1 });
  load();
}
async function toggleAll() {
  const target = allChecked.value ? 0 : 1;
  await Promise.all(cart.value.map((i) => updateCart(i.id, { selected: target })));
  load();
}
async function changeQty(item, delta) {
  const q = item.quantity + delta;
  if (q < 1) return;
  if (q > item.stock) { uni.showToast({ title: '库存不足', icon: 'none' }); return; }
  await updateCart(item.id, { quantity: q });
  load();
}
async function remove(item) {
  await removeCart(item.id);
  load();
}

function onCheckout() {
  if (!checkedCount.value) { uni.showToast({ title: '请选择商品', icon: 'none' }); return; }
  uni.navigateTo({ url: '/pages/order/confirm?fromCart=1' });
}
const goLogin = () => uni.navigateTo({ url: '/pages/user/login' });

onMounted(load);
onShow(load);
</script>

<style scoped>
.page { padding-bottom: 130rpx; }
.login-tip { display: flex; flex-direction: column; align-items: center; padding: 120rpx 0; gap: 24rpx; color: #90a4ae; }
.login-btn { width: 300rpx; margin-top: 20rpx; }
.cart-list { padding: 20rpx; }
.cart-item { display: flex; align-items: center; background: #fff; border-radius: 16rpx; padding: 20rpx; margin-bottom: 16rpx; }
.check { width: 44rpx; height: 44rpx; border-radius: 50%; border: 2rpx solid #cfd8dc; display: flex; align-items: center; justify-content: center; color: transparent; font-size: 28rpx; flex-shrink: 0; }
.check.checked { background: #2e7d32; border-color: #2e7d32; color: #fff; }
.thumb { width: 140rpx; height: 140rpx; border-radius: 12rpx; margin: 0 20rpx; background: #f5f7f5; }
.item-info { flex: 1; overflow: hidden; }
.item-name { font-size: 28rpx; font-weight: 600; }
.item-unit { font-size: 22rpx; margin-top: 4rpx; }
.item-bottom { display: flex; align-items: center; justify-content: space-between; margin-top: 16rpx; }
.price { font-size: 32rpx; }
.stepper { display: inline-flex; align-items: center; border: 1rpx solid #e0e0e0; border-radius: 8rpx; }
.step-btn { width: 52rpx; height: 52rpx; line-height: 52rpx; text-align: center; font-size: 28rpx; }
.step-num { width: 60rpx; text-align: center; font-size: 26rpx; }
.del { color: #b0bec5; font-size: 32rpx; padding: 0 10rpx; }
.empty { display: flex; flex-direction: column; align-items: center; color: #90a4ae; padding: 80rpx 0; gap: 20rpx; }
.bottom-bar { position: fixed; left: 0; right: 0; bottom: 0; height: 110rpx; background: #fff; display: flex; align-items: center; padding: 0 24rpx; gap: 20rpx; box-shadow: 0 -2rpx 10rpx rgba(0,0,0,.06); }
.select-all { display: flex; align-items: center; gap: 12rpx; font-size: 26rpx; }
.total { flex: 1; text-align: right; font-size: 26rpx; }
.checkout { width: 220rpx; height: 80rpx; line-height: 80rpx; font-size: 28rpx; }
</style>
