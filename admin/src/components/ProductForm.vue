<template>
  <el-dialog
    :model-value="visible"
    :title="isEdit ? '编辑商品' : '新增商品'"
    width="560px"
    @update:model-value="$emit('update:visible', $event)"
    @closed="onClosed"
  >
    <el-form ref="formRef" :model="form" :rules="rules" label-width="90px">
      <el-form-item label="商品名称" prop="name">
        <el-input v-model="form.name" placeholder="请输入商品名称" />
      </el-form-item>
      <el-form-item label="分类" prop="categoryId">
        <el-select v-model="form.categoryId" placeholder="请选择分类" style="width:100%">
          <el-option v-for="c in categories" :key="c.id" :label="c.name" :value="c.id" />
        </el-select>
      </el-form-item>
      <el-row :gutter="16">
        <el-col :span="12">
          <el-form-item label="单价(元)" prop="price">
            <el-input-number v-model="form.price" :min="0.01" :precision="2" style="width:100%" />
          </el-form-item>
        </el-col>
        <el-col :span="12">
          <el-form-item label="库存" prop="stock">
            <el-input-number v-model="form.stock" :min="0" :step="10" style="width:100%" />
          </el-form-item>
        </el-col>
      </el-row>
      <el-form-item label="单位">
        <el-input v-model="form.unit" placeholder="如：箱(5斤)" />
      </el-form-item>
      <el-form-item label="产地">
        <el-input v-model="form.origin" placeholder="如：陕西洛川" />
      </el-form-item>
      <el-form-item label="封面URL">
        <el-input v-model="form.cover" placeholder="图片地址（演示用 images/xxx.svg）" />
      </el-form-item>
      <el-form-item label="描述">
        <el-input v-model="form.description" type="textarea" :rows="3" placeholder="商品卖点描述" />
      </el-form-item>
      <el-form-item label="状态">
        <el-switch v-model="form.status" :active-value="1" :inactive-value="0" active-text="上架" inactive-text="下架" />
      </el-form-item>
    </el-form>
    <template #footer>
      <el-button @click="$emit('update:visible', false)">取消</el-button>
      <el-button type="primary" @click="onSubmit">确定</el-button>
    </template>
  </el-dialog>
</template>

<script setup>
import { ref, reactive, computed, watch } from 'vue';
import { ElMessage } from 'element-plus';

const props = defineProps({
  visible: Boolean,
  formData: { type: Object, default: () => ({}) },
  categories: { type: Array, default: () => [] },
});
const emit = defineEmits(['update:visible', 'submit']);

const formRef = ref();
const isEdit = computed(() => !!props.formData.id);
const emptyForm = () => ({ name: '', categoryId: null, price: 1, stock: 0, unit: '份', origin: '', cover: '', description: '', status: 1 });
const form = reactive(emptyForm());

watch(() => props.visible, (v) => {
  if (v) Object.assign(form, emptyForm(), props.formData);
});

const rules = {
  name: [{ required: true, min: 2, max: 50, message: '名称长度 2-50 字', trigger: 'blur' }],
  categoryId: [{ required: true, message: '请选择分类', trigger: 'change' }],
  price: [{ required: true, type: 'number', min: 0.01, message: '价格须大于 0', trigger: 'blur' }],
  stock: [{ required: true, type: 'number', min: 0, message: '库存须为非负整数', trigger: 'blur' }],
};

async function onSubmit() {
  await formRef.value.validate();
  emit('submit', { ...form });
}

function onClosed() {
  formRef.value?.clearValidate();
}
</script>
