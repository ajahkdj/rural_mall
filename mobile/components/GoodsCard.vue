<template>
  <view class="goods-card" @click="onDetail">
    <image
      class="goods-img" :src="'/static/' + goods.cover" mode="aspectFill"
      lazy-load @error="imgError = true"
    />
    <view v-if="imgError" class="img-fallback">🌾</view>
    <view class="goods-info">
      <view class="goods-name">{{ goods.name }}</view>
      <view class="goods-origin">📍 {{ goods.origin }} · {{ goods.unit }}</view>
      <view class="goods-bottom">
        <view class="price">¥{{ goods.price.toFixed ? goods.price.toFixed(2) : goods.price }}</view>
        <view class="stock" v-if="goods.stock < 100">仅剩{{ goods.stock }}件</view>
      </view>
    </view>
  </view>
</template>

<script setup>
import { ref } from 'vue';
const props = defineProps({ goods: { type: Object, required: true } });
const imgError = ref(false);

function onDetail() {
  uni.navigateTo({ url: `/pages/goods/detail?id=${props.goods.id}` });
}
</script>

<style scoped>
.goods-card { display: flex; background: #fff; border-radius: 16rpx; padding: 20rpx; margin: 0 0 16rpx; align-items: center; }
.goods-img { width: 180rpx; height: 180rpx; border-radius: 12rpx; flex-shrink: 0; background: #f5f7f5; }
.img-fallback { position: absolute; width: 180rpx; height: 180rpx; display: flex; align-items: center; justify-content: center; font-size: 48rpx; }
.goods-info { flex: 1; margin-left: 20rpx; overflow: hidden; }
.goods-name { font-size: 30rpx; font-weight: 600; display: -webkit-box; -webkit-line-clamp: 2; -webkit-box-orient: vertical; overflow: hidden; }
.goods-origin { font-size: 22rpx; color: #90a4ae; margin-top: 8rpx; }
.goods-bottom { display: flex; align-items: center; justify-content: space-between; margin-top: 16rpx; }
.price { font-size: 34rpx; }
.stock { font-size: 20rpx; color: #e53935; background: #ffebee; padding: 4rpx 12rpx; border-radius: 20rpx; }
</style>
