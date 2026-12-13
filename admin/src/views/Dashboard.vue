<template>
  <div>
    <el-row :gutter="16">
      <el-col :span="6" v-for="card in cards" :key="card.label">
        <el-card class="stat-card" shadow="hover">
          <div class="stat-icon" :style="{ background: card.color }">
            <el-icon :size="24"><component :is="card.icon" /></el-icon>
          </div>
          <div class="stat-info">
            <div class="stat-value">{{ card.value }}</div>
            <div class="stat-label">{{ card.label }}</div>
          </div>
        </el-card>
      </el-col>
    </el-row>

    <el-row :gutter="16" style="margin-top:16px">
      <el-col :span="16">
        <el-card>
          <template #header><span>📈 销售概览（近7天，演示数据）</span></template>
          <div class="chart-placeholder">
            <div v-for="(h, i) in bars" :key="i" class="bar-wrap">
              <div class="bar" :style="{ height: h + '%' }"></div>
              <span class="bar-label">周{{ ['一','二','三','四','五','六','日'][i] }}</span>
            </div>
          </div>
        </el-card>
      </el-col>
      <el-col :span="8">
        <el-card>
          <template #header><span>⚠️ 库存预警</span></template>
          <el-list>
            <div v-for="p in lowStock" :key="p.id" class="low-item">
              <span>{{ p.name }}</span>
              <el-tag type="warning" size="small">{{ p.stock }} 件</el-tag>
            </div>
            <el-empty v-if="!lowStock.length" description="暂无预警" :image-size="60" />
          </el-list>
        </el-card>
      </el-col>
    </el-row>
  </div>
</template>

<script setup>
import { ref, computed, onMounted } from 'vue';
import { getProducts } from '@/api/product';
import { getOrders } from '@/api/order';

const totalProducts = ref(0);
const totalOrders = ref(0);
const lowStock = ref([]);
const bars = [45, 62, 38, 78, 55, 88, 70];

const cards = computed(() => [
  { label: '在售商品', value: totalProducts.value, icon: 'Goods', color: '#2e7d32' },
  { label: '订单总数', value: totalOrders.value, icon: 'List', color: '#ef6c00' },
  { label: '库存预警', value: lowStock.value.length, icon: 'Warning', color: '#e53935' },
  { label: '分类数量', value: 5, icon: 'Grid', color: '#1976d2' },
]);

onMounted(async () => {
  try {
    const [p, o] = await Promise.all([
      getProducts({ page: 1, size: 50 }),
      getOrders({ page: 1, size: 50 }),
    ]);
    totalProducts.value = p.total;
    totalOrders.value = o.total;
    lowStock.value = p.data.filter((x) => x.stock < 100);
  } catch (e) { /* 请求层已统一提示 */ }
});
</script>

<style scoped>
.stat-card { display: flex; align-items: center; gap: 16px; }
.stat-icon { width: 56px; height: 56px; border-radius: 12px; display: flex; align-items: center; justify-content: center; color: #fff; }
.stat-value { font-size: 26px; font-weight: 700; }
.stat-label { color: #90a4ae; font-size: 13px; margin-top: 4px; }
.chart-placeholder { height: 240px; display: flex; align-items: flex-end; justify-content: space-around; padding: 20px; }
.bar-wrap { display: flex; flex-direction: column; align-items: center; height: 100%; justify-content: flex-end; gap: 8px; }
.bar { width: 36px; background: linear-gradient(180deg, #66bb6a, #2e7d32); border-radius: 6px 6px 0 0; transition: height .3s; }
.bar-label { font-size: 12px; color: #90a4ae; }
.low-item { display: flex; justify-content: space-between; align-items: center; padding: 10px 0; border-bottom: 1px solid #f0f0f0; font-size: 13px; }
</style>
