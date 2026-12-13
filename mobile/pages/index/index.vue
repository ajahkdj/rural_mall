<template>
  <view class="page">
    <!-- 顶部搜索 -->
    <view class="search-bar" @click="goSearch">
      <text class="search-icon">🔍</text>
      <text class="search-placeholder">搜索农产品、产地...</text>
    </view>

    <!-- 轮播图（AIGC 素材） -->
    <swiper class="banner" indicator-dots autoplay circular :interval="4000">
      <swiper-item v-for="b in banners" :key="b.title">
        <view class="banner-item" :style="{ background: b.bg }">
          <text class="banner-emoji">{{ b.emoji }}</text>
          <view class="banner-text">
            <text class="banner-title">{{ b.title }}</text>
            <text class="banner-sub">{{ b.sub }}</text>
          </view>
        </view>
      </swiper-item>
    </swiper>

    <!-- 分类宫格 -->
    <view class="card section">
      <view class="section-title">分类导航</view>
      <view class="category-grid">
        <view class="category-item" v-for="c in categories" :key="c.id" @click="goCategory(c.id)">
          <view class="category-icon">{{ c.icon }}</view>
          <text>{{ c.name }}</text>
        </view>
      </view>
    </view>

    <!-- 推荐商品 -->
    <view class="section">
      <view class="section-title">🌱 助农优选</view>
      <GoodsCard v-for="g in products" :key="g.id" :goods="g" />
      <view class="empty" v-if="!products.length && !loading">暂无商品</view>
    </view>
  </view>
</template>

<script setup>
import { ref, onMounted } from 'vue';
import { onPullDownRefresh } from '@dcloudio/uni-app';
import { getProducts, getCategories } from '@/api/goods';
import GoodsCard from '@/components/GoodsCard.vue';

const banners = [
  { title: '原产地直发', sub: '新鲜到家 · 助力乡村振兴', emoji: '🌾', bg: 'linear-gradient(135deg,#2e7d32,#66bb6a)' },
  { title: '农家自产', sub: '绿色有机 · 看得见的品质', emoji: '🍎', bg: 'linear-gradient(135deg,#ef6c00,#ffa726)' },
  { title: '产地溯源', sub: '每一份都是匠心之选', emoji: '🍵', bg: 'linear-gradient(135deg,#00695c,#26a69a)' },
];
const categories = ref([]);
const products = ref([]);
const loading = ref(false);

async function load() {
  loading.value = true;
  try {
    const [p, c] = await Promise.all([
      getProducts({ page: 1, size: 6 }),
      getCategories(),
    ]);
    products.value = p.list || [];
    categories.value = c;
  } catch (e) { /* 请求层已提示 */ }
  finally { loading.value = false; }
}

const goSearch = () => uni.navigateTo({ url: '/pages/goods/list' });
const goCategory = (id) => uni.navigateTo({ url: `/pages/goods/list?categoryId=${id}` });

onMounted(load);
onPullDownRefresh(async () => { await load(); uni.stopPullDownRefresh(); });
</script>

<style scoped>
.page { padding-bottom: 20rpx; }
.search-bar { margin: 20rpx; height: 72rpx; background: #fff; border-radius: 36rpx; display: flex; align-items: center; padding: 0 28rpx; }
.search-icon { font-size: 28rpx; margin-right: 12rpx; }
.search-placeholder { color: #90a4ae; font-size: 26rpx; }
.banner { height: 280rpx; margin: 0 20rpx; border-radius: 16rpx; overflow: hidden; }
.banner-item { height: 100%; display: flex; align-items: center; padding: 0 40rpx; }
.banner-emoji { font-size: 100rpx; margin-right: 30rpx; }
.banner-title { display: block; font-size: 40rpx; color: #fff; font-weight: 700; }
.banner-sub { display: block; font-size: 24rpx; color: rgba(255,255,255,.85); margin-top: 12rpx; }
.section { margin: 20rpx; }
.section-title { font-size: 32rpx; font-weight: 700; margin-bottom: 20rpx; }
.category-grid { display: flex; flex-wrap: wrap; }
.category-item { width: 20%; display: flex; flex-direction: column; align-items: center; font-size: 24rpx; margin-bottom: 20rpx; }
.category-icon { font-size: 56rpx; margin-bottom: 8rpx; }
.empty { text-align: center; color: #90a4ae; padding: 40rpx; }
</style>
