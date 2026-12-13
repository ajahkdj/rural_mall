<template>
  <div class="page-card">
    <div class="toolbar">
      <el-input v-model="query.keyword" placeholder="搜索商品名/产地" clearable style="width:220px" @keyup.enter="onSearch" />
      <el-select v-model="query.categoryId" placeholder="全部分类" clearable style="width:160px">
        <el-option v-for="c in categories" :key="c.id" :label="c.name" :value="c.id" />
      </el-select>
      <el-button type="primary" @click="onSearch">查询</el-button>
      <el-button @click="onReset">重置</el-button>
      <div class="spacer"></div>
      <el-button type="success" :icon="Plus" @click="onAdd">新增商品</el-button>
    </div>

    <el-table :data="list" v-loading="loading" border stripe>
      <el-table-column label="商品" min-width="240">
        <template #default="{ row }">
          <div class="goods-cell">
            <el-image :src="'/'+row.cover" fit="cover" class="thumb">
              <template #error><div class="thumb-photo">📦</div></template>
            </el-image>
            <div>
              <div class="goods-name">{{ row.name }}</div>
              <div class="goods-origin">📍 {{ row.origin }}</div>
            </div>
          </div>
        </template>
      </el-table-column>
      <el-table-column prop="categoryName" label="分类" width="110" />
      <el-table-column label="价格" width="100">
        <template #default="{ row }"><span class="text-price">¥{{ row.price.toFixed(2) }}</span></template>
      </el-table-column>
      <el-table-column label="库存" width="100">
        <template #default="{ row }">
          <el-tag v-if="row.stock < 100" type="danger" size="small">{{ row.stock }}</el-tag>
          <span v-else>{{ row.stock }}</span>
        </template>
      </el-table-column>
      <el-table-column prop="unit" label="单位" width="100" />
      <el-table-column label="状态" width="90">
        <template #default="{ row }">
          <el-tag :type="row.status === 1 ? 'success' : 'info'" size="small">{{ row.status === 1 ? '上架' : '下架' }}</el-tag>
        </template>
      </el-table-column>
      <el-table-column label="操作" width="160" fixed="right">
        <template #default="{ row }">
          <el-button link type="primary" @click="onEdit(row)">编辑</el-button>
          <el-button link type="danger" @click="onDelete(row)">删除</el-button>
        </template>
      </el-table-column>
    </el-table>

    <div class="pagination">
      <el-pagination
        v-model:current-page="query.page"
        v-model:page-size="query.size"
        :page-sizes="[5,10,20]"
        :total="total"
        layout="total, sizes, prev, pager, next, jumper"
        @size-change="load"
        @current-change="load"
      />
    </div>

    <ProductForm
      v-model:visible="formVisible"
      :form-data="editing"
      :categories="categories"
      @submit="onSubmit"
    />
  </div>
</template>

<script setup>
import { ref, reactive, onMounted } from 'vue';
import { Plus } from '@element-plus/icons-vue';
import { ElMessage, ElMessageBox } from 'element-plus';
import { getProducts, addProduct, updateProduct, deleteProduct } from '@/api/product';
import { getCategories } from '@/api/category';
import ProductForm from '@/components/ProductForm.vue';

const loading = ref(false);
const list = ref([]);
const total = ref(0);
const categories = ref([]);
const query = reactive({ page: 1, size: 10, keyword: '', categoryId: null });
const formVisible = ref(false);
const editing = ref({});

async function load() {
  loading.value = true;
  try {
    const res = await getProducts({ ...query });
    list.value = res.data;
    total.value = res.total;
  } finally {
    loading.value = false;
  }
}

function onSearch() { query.page = 1; load(); }
function onReset() { query.keyword = ''; query.categoryId = null; query.page = 1; load(); }
function onAdd() { editing.value = {}; formVisible.value = true; }
function onEdit(row) { editing.value = { ...row }; formVisible.value = true; }

async function onSubmit(form) {
  if (form.id) {
    await updateProduct(form.id, form);
    ElMessage.success('更新成功');
  } else {
    await addProduct(form);
    ElMessage.success('新增成功');
  }
  formVisible.value = false;
  load();
}

async function onDelete(row) {
  await ElMessageBox.confirm(`确认删除「${row.name}」？`, '提示', { type: 'warning' });
  await deleteProduct(row.id);
  ElMessage.success('删除成功');
  load();
}

onMounted(async () => {
  categories.value = (await getCategories()).data;
  load();
});
</script>

<style scoped>
.goods-cell { display: flex; align-items: center; gap: 12px; }
.thumb, .thumb-photo { width: 56px; height: 56px; border-radius: 8px; flex-shrink: 0; }
.thumb-photo { background: #f5f7f5; display: flex; align-items: center; justify-content: center; font-size: 24px; }
.goods-name { font-weight: 600; }
.goods-origin { font-size: 12px; color: #90a4ae; margin-top: 4px; }
.pagination { display: flex; justify-content: flex-end; margin-top: 16px; }
</style>
