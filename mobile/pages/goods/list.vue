<template>
  <view class="page">
    <!-- 搜索框（防抖 300ms） -->
    <view class="search-bar">
      <text class="search-icon">🔍</text>
      <input
        class="search-input" v-model="keyword" placeholder="搜索商品/产地"
        confirm-type="search" @confirm="onSearch" @input="onInputWatch"
      />
      <text class="search-btn" @click="onSearch">搜索</text>
    </view>

    <!-- 分类横向滚动 -->
    <scroll-view class="cat-bar" scroll-x>
      <view class="cat-list">
        <view
          v-for="c in categories" :key="c.id"
          class="cat-item" :class="{ active: currentCat === c.id }"
          @click="onCategory(c.id)"
        >{{ c.name }}</view>
      </view>
    </scroll-view>

    <!-- 商品列表 -->
    <view class="goods-list">
      <GoodsCard v-for="g in goods" :key="g.id" :goods="g" />
      <view class="load-more" v-if="goods.length && !hasMore">— 没有更多了 —</view>
      <view class="load-more" v-if="loading">加载中...</view>
      <view class="empty" v-if="!goods.length && !loading">
        <text style="font-size:80rpx">🌾</text>
        <text>暂无商品，换个关键词试试</text>
      </view>
    </view>
  </view>
</template>

<script setup>
import { ref, onMounted } from 'vue';
import { onLoad, onPullDownRefresh, onReachBottom } from '@dcloudio/uni-app';
import { getProducts, getCategories } from '@/api/goods';
import GoodsCard from '@/components/GoodsCard.vue';

const keyword = ref('');
const categories = ref([]);
const currentCat = ref(null);
const goods = ref([]);
const page = ref(1);
const size = 10;
const total = ref(0);
const loading = ref(false);
let timer = null;
const hasMore = () => goods.value.length < total.value;

async function load(reset = false) {
  if (loading.value) return;
  loading.value = true;
  if (reset) page.value = 1;
  try {
    const res = await getProducts({
      page: page.value, size,
      keyword: keyword.value, categoryId: currentCat.value || '',
    });
    const list = res.list || [];
    goods.value = reset ? list : goods.value.concat(list);
    total.value = res.total || 0;
  } catch (e) { /* 请求层已提示 */ }
  finally { loading.value = false; }
}

function onSearch() { load(true); }
function onCategory(id) {
  currentCat.value = currentCat.value === id ? null : id;
  load(true);
}
// 输入防抖
function onInputWatch() {
  clearTimeout(timer);
  timer = setTimeout(() => load(true), 300);
}

onLoad((options) => {
  if (options.categoryId) currentCat.value = Number(options.categoryId);
  if (options.keyword) keyword.value = options.keyword;
});
onMounted(async () => {
  categories.value = await getCategories();
  load(true);
});
onPullDownRefresh(async () => { await load(true); uni.stopPullDownRefresh(); });
onReachBottom(() => { if (hasMore()) { page.value += 1; load(false); } });
</script>

<style scoped>
.page { padding-bottom: 20rpx; }
.search-bar { margin: 20rpx; height: 76rpx; background: #fff; border-radius: 38rpx; display: flex; align-items: center; padding: 0 24rpx; }
.search-icon { font-size: 28rpx; margin-right: 12rpx; }
.search-input { flex: 1; font-size: 28rpx; }
.search-btn { color: #2e7d32; font-size: 26rpx; font-weight: 600; padding-left: 16rpx; }
.cat-bar { white-space: nowrap; padding: 0 20rpx; margin-bottom: 12rpx; }
.cat-list { display: inline-flex; gap: 20rpx; }
.cat-item { display: inline-block; padding: 14rpx 30rpx; background: #fff; border-radius: 40rpx; font-size: 26rpx; color: #607d8b; }
.cat-item.active { background: #2e7d32; color: #fff; }
.goods-list { padding: 0 20rpx; }
.load-more { text-align: center; color: #90a4ae; font-size: 24rpx; padding: 30rpx; }
.empty { display: flex; flex-direction: column; align-items: center; color: #90a4ae; padding: 80rpx 0; gap: 20rpx; }
</style>
