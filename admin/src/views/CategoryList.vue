<template>
  <div class="page-card">
    <el-table :data="categories" border stripe>
      <el-table-column prop="id" label="ID" width="80" />
      <el-table-column label="分类名">
        <template #default="{ row }"><span style="font-size:18px;margin-right:8px">{{ row.icon }}</span>{{ row.name }}</template>
      </el-table-column>
      <el-table-column prop="sort" label="排序" width="100" />
    </el-table>
  </div>
</template>

<script setup>
import { ref, onMounted } from 'vue';
import { getCategories } from '@/api/category';
const categories = ref([]);
onMounted(async () => { categories.value = (await getCategories()).data; });
</script>
