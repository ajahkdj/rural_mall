<template>
  <div class="page-card">
    <div class="toolbar">
      <span style="font-weight:600;font-size:16px">订单列表</span>
      <div class="spacer"></div>
      <el-tag type="info">共 {{ total }} 笔订单</el-tag>
    </div>
    <el-table :data="list" v-loading="loading" border stripe>
      <el-table-column prop="orderNo" label="订单号" width="200" />
      <el-table-column label="商品" min-width="220">
        <template #default="{ row }">
          <div v-for="it in row.items" :key="it.id" class="order-item">
            {{ it.productName }} <span class="muted">×{{ it.quantity }}</span>
          </div>
        </template>
      </el-table-column>
      <el-table-column label="金额" width="110">
        <template #default="{ row }"><span class="text-price">¥{{ row.totalAmount.toFixed(2) }}</span></template>
      </el-table-column>
      <el-table-column label="收货人" width="120">
        <template #default="{ row }">{{ row.receiver }}<div class="muted">{{ maskPhone(row.phone) }}</div></template>
      </el-table-column>
      <el-table-column prop="address" label="地址" min-width="180" />
      <el-table-column label="状态" width="100">
        <template #default="{ row }">
          <el-tag :type="statusType(row.status)" size="small">{{ statusText(row.status) }}</el-tag>
        </template>
      </el-table-column>
      <el-table-column label="下单时间" width="170">
        <template #default="{ row }">{{ formatTime(row.createdAt) }}</template>
      </el-table-column>
    </el-table>
    <div class="pagination">
      <el-pagination
        v-model:current-page="query.page" v-model:page-size="query.size"
        :total="total" layout="total, prev, pager, next"
        @size-change="load" @current-change="load"
      />
    </div>
  </div>
</template>

<script setup>
import { ref, reactive, onMounted } from 'vue';
import { getOrders } from '@/api/order';
import { maskPhone } from '@/utils/mask';

const loading = ref(false);
const list = ref([]);
const total = ref(0);
const query = reactive({ page: 1, size: 10 });

async function load() {
  loading.value = true;
  try {
    const res = await getOrders({ ...query });
    list.value = res.data;
    total.value = res.total;
  } finally { loading.value = false; }
}

const statusText = (s) => ({ pending: '待处理', paid: '已支付', cancelled: '已取消' }[s] || s);
const statusType = (s) => ({ pending: 'warning', paid: 'success', cancelled: 'info' }[s] || 'info');
const formatTime = (t) => t ? new Date(t).toLocaleString('zh-CN') : '';

onMounted(load);
</script>

<style scoped>
.order-item { padding: 2px 0; }
.muted { color: #90a4ae; font-size: 12px; }
.pagination { display: flex; justify-content: flex-end; margin-top: 16px; }
</style>
