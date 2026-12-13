<template>
  <view class="page">
    <!-- 收货信息 -->
    <view class="card">
      <view class="section-title">📦 收货信息</view>
      <view class="form-row">
        <text class="label">收货人</text>
        <input class="input" v-model="form.receiver" placeholder="请输入收货人姓名" />
      </view>
      <view class="form-row">
        <text class="label">手机号</text>
        <input class="input" v-model="form.phone" type="number" maxlength="11" placeholder="请输入手机号" />
      </view>
      <view class="form-row">
        <text class="label">地址</text>
        <input class="input" v-model="form.address" placeholder="请输入详细收货地址" />
      </view>
    </view>

    <!-- 商品清单 -->
    <view class="card">
      <view class="section-title">🌾 商品清单</view>
      <view class="order-item" v-for="it in items" :key="it.productId">
        <image class="thumb" :src="'/static/' + it.cover" mode="aspectFill" />
        <view class="item-info">
          <view class="item-name">{{ it.name }}</view>
          <view class="muted">{{ it.unit }}</view>
        </view>
        <view class="item-right">
          <text class="price">¥{{ Number(it.price).toFixed(2) }}</text>
          <text class="muted">×{{ it.quantity }}</text>
        </view>
      </view>
    </view>

    <view class="bottom-bar">
      <view class="total">合计：<text class="price">¥{{ totalAmount.toFixed(2) }}</text></view>
      <button class="btn-primary submit-btn" :disabled="submitting" @click="onSubmit">
        {{ submitting ? '提交中...' : '提交订单' }}
      </button>
    </view>
  </view>
</template>

<script setup>
import { ref, reactive, computed } from 'vue';
import { onLoad } from '@dcloudio/uni-app';
import { getProduct, getCart, addToCart, createOrder } from '@/api/goods';

const items = ref([]);
const fromCart = ref(false);
const form = reactive({ receiver: '', phone: '', address: '' });
const submitting = ref(false);

const totalAmount = computed(() =>
  items.value.reduce((s, it) => s + it.price * it.quantity, 0)
);

onLoad(async (options) => {
  fromCart.value = options.fromCart === '1';
  if (fromCart.value) {
    const cart = await getCart();
    items.value = cart.filter((c) => c.selected).map((c) => ({
      productId: c.productId, name: c.name, price: c.price, quantity: c.quantity,
      cover: c.cover, unit: c.unit,
    }));
  } else {
    const p = await getProduct(options.productId);
    items.value = [{
      productId: p.id, name: p.name, price: p.price,
      quantity: Number(options.quantity) || 1, cover: p.cover, unit: p.unit,
    }];
  }
});

async function onSubmit() {
  if (!form.receiver.trim()) return uni.showToast({ title: '请填写收货人', icon: 'none' });
  if (!/^1\d{10}$/.test(form.phone)) return uni.showToast({ title: '手机号格式不正确', icon: 'none' });
  if (!form.address.trim()) return uni.showToast({ title: '请填写收货地址', icon: 'none' });

  submitting.value = true;
  try {
    if (fromCart.value) {
      await createOrder({ ...form });
    } else {
      // 立即购买：先加入购物车，再下单该条目
      const it = items.value[0];
      await addToCart({ productId: it.productId, quantity: it.quantity });
      const cart = await getCart();
      const target = cart.find((c) => c.productId === it.productId);
      await createOrder({ ...form, cartIds: target ? [target.id] : undefined });
    }
    uni.showToast({ title: '下单成功', icon: 'success' });
    setTimeout(() => uni.redirectTo({ url: '/pages/order/list' }), 800);
  } catch (e) {
    /* 请求层已提示 */
  } finally {
    submitting.value = false;
  }
}
</script>

<style scoped>
.page { padding-bottom: 140rpx; }
.section-title { font-size: 30rpx; font-weight: 600; margin-bottom: 20rpx; }
.form-row { display: flex; align-items: center; padding: 20rpx 0; border-bottom: 1rpx solid #f0f0f0; }
.label { width: 120rpx; color: #607d8b; font-size: 28rpx; }
.input { flex: 1; font-size: 28rpx; }
.order-item { display: flex; align-items: center; padding: 16rpx 0; }
.thumb { width: 120rpx; height: 120rpx; border-radius: 12rpx; background: #f5f7f5; }
.item-info { flex: 1; margin-left: 20rpx; }
.item-name { font-size: 28rpx; font-weight: 600; }
.item-right { text-align: right; }
.item-right .price { display: block; font-size: 30rpx; }
.bottom-bar { position: fixed; left: 0; right: 0; bottom: 0; height: 110rpx; background: #fff; display: flex; align-items: center; padding: 0 24rpx; box-shadow: 0 -2rpx 10rpx rgba(0,0,0,.06); }
.total { flex: 1; font-size: 28rpx; }
.submit-btn { width: 240rpx; height: 80rpx; line-height: 80rpx; font-size: 28rpx; }
</style>
