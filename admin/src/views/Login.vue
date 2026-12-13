<template>
  <div class="login-page">
    <div class="login-box">
      <div class="brand">
        <div class="logo">🌾</div>
        <h1>乡村振兴助农商城</h1>
        <p>农产品展示与订购 · 管理后台</p>
      </div>
      <el-form ref="formRef" :model="form" :rules="rules" label-width="0" @keyup.enter="onSubmit">
        <el-form-item prop="username">
          <el-input v-model="form.username" placeholder="请输入账号" size="large" prefix-icon="User" />
        </el-form-item>
        <el-form-item prop="password">
          <el-input v-model="form.password" type="password" placeholder="请输入密码" size="large" prefix-icon="Lock" show-password />
        </el-form-item>
        <el-button type="primary" size="large" style="width:100%" :loading="loading" @click="onSubmit">登 录</el-button>
      </el-form>
      <div class="tips">
        <span>演示账号：</span>
        <el-button link type="primary" @click="fill('admin')">管理员 admin/123456</el-button>
        <el-button link type="primary" @click="fill('user')">用户 user/123456</el-button>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, reactive } from 'vue';
import { useRouter, useRoute } from 'vue-router';
import { useUserStore } from '@/store/user';
import { ElMessage } from 'element-plus';

const router = useRouter();
const route = useRoute();
const store = useUserStore();
const formRef = ref();
const loading = ref(false);
const form = reactive({ username: '', password: '' });
const rules = {
  username: [{ required: true, message: '请输入账号', trigger: 'blur' }],
  password: [{ required: true, message: '请输入密码', trigger: 'blur' }],
};

function fill(account) {
  form.username = account;
  form.password = '123456';
}

async function onSubmit() {
  await formRef.value.validate();
  loading.value = true;
  try {
    await store.login({ username: form.username, password: form.password });
    ElMessage.success('登录成功');
    router.push(route.query.redirect || '/dashboard');
  } finally {
    loading.value = false;
  }
}
</script>

<style scoped>
.login-page { min-height: 100vh; display: flex; align-items: center; justify-content: center; background: linear-gradient(135deg, #2e7d32 0%, #66bb6a 100%); }
.login-box { width: 420px; background: #fff; border-radius: 16px; padding: 40px; box-shadow: 0 20px 60px rgba(0,0,0,.2); }
.brand { text-align: center; margin-bottom: 30px; }
.brand .logo { font-size: 48px; }
.brand h1 { font-size: 22px; margin: 12px 0 6px; color: var(--color-primary); }
.brand p { color: #90a4ae; font-size: 13px; }
.tips { margin-top: 20px; text-align: center; font-size: 12px; color: #90a4ae; }
</style>
