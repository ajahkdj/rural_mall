<template>
  <view class="page">
    <view class="order-card" v-for="o in orders" :key="o.id">
      <view class="order-head">
        <text class="order-no">{{ o.orderNo }}</text>
        <text class="status" :class="o.status">{{ statusText(o.status) }}</text>
      </view>
      <view class="order-items">
        <view class="oi" v-for="it in o.items" :key="it.id">
          <text class="oi-name">{{ it.productName }}</text>
          <text class="muted">×{{ it.quantity }}</text>
          <text class="oi-price">¥{{ Number(it.price).toFixed(2) }}</text>
        </view>
      </view>
      <view class="order-foot">
        <text class="muted">{{ formatTime(o.createdAt) }}</text>
        <text class="amount">合计 ¥{{ Number(o.totalAmount).toFixed(2) }}</text>
      </view>
      <view class="order-actions" v-if="o.status === 'pending'">
        <button size="mini" class="cancel-btn" @click="onCancel(o)">取消订单</button>
      </view>
    </view>
    <view class="empty" v-if="!orders.length && !loading">
      <text style="font-size:80rpx">📋</text>
      <text>还没有订单，去挑选农产品吧</text>
    </view>
  </view>
</template>

<script setup>
import { ref } from 'vue';
import { onShow } from '@dcloudio/uni-app';
import { getOrders, cancelOrder } from '@/api/goods';

const orders = ref([]);
const loading = ref(false);

async function load() {
  loading.value = true;
  try {
    const res = await getOrders({ page: 1, size: 20 });
    orders.value = res.list || [];
  } catch (e) { /* ignore */ }
  finally { loading.value = false; }
}

async function onCancel(o) {
  uni.showModal({
    title: '取消订单',
    content: '确认取消该订单？',
    success: async (r) => {
      if (!r.confirm) return;
      try {
        await cancelOrder(o.id);
        uni.showToast({ title: '已取消' });
        load();
      } catch (e) { /* 请求层已提示 */ }
    },
  });
}

const statusText = (s) => ({ pending: '待处理', paid: '已支付', cancelled: '已取消' }[s] || s);
const formatTime = (t) => (t ? new Date(t).toLocaleString() : '');

onShow(load);
</script>

<style scoped>
.page { padding: 20rpx; }
.order-card { background: #fff; border-radius: 16rpx; padding: 24rpx; margin-bottom: 20rpx; }
.order-head { display: flex; justify-content: space-between; align-items: center; padding-bottom: 16rpx; border-bottom: 1rpx solid #f0f0f0; }
.order-no { font-size: 24rpx; color: #607d8b; }
.status { font-size: 24rpx; padding: 4rpx 16rpx; border-radius: 20rpx; }
.status.pending { color: #ef6c00; background: #fff3e0; }
.status.paid { color: #2e7d32; background: #e8f5e9; }
.status.cancelled { color: #90a4ae; background: #eceff1; }
.order-items { padding: 16rpx 0; }
.oi { display: flex; align-items: center; padding: 8rpx 0; font-size: 26rpx; }
.oi-name { flex: 1; }
.oi-price { color: #e53935; margin-left: 20rpx; }
.order-foot { display: flex; justify-content: space-between; align-items: center; padding-top: 12rpx; border-top: 1rpx solid #f0f0f0; }
.amount { font-weight: 700; color: #e53935; }
.order-actions { display: flex; justify-content: flex-end; margin-top: 16rpx; }
.cancel-btn { border: 1rpx solid #cfd8dc; background: #fff; color: #607d8b; font-size: 24rpx; }
.empty { display: flex; flex-direction: column; align-items: center; color: #90a4ae; padding: 100rpx 0; gap: 20rpx; }
</style>
