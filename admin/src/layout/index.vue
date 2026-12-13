<template>
  <el-container class="layout">
    <el-aside :width="collapsed ? '64px' : '210px'" class="aside">
      <div class="logo">
        <span v-if="!collapsed">🌾 助农商城</span>
        <span v-else>🌾</span>
      </div>
      <el-menu
        :default-active="route.path"
        :collapse="collapsed"
        :collapse-transition="false"
        background-color="#1b2e1d"
        text-color="#c8d6c9"
        active-text-color="#8bc34a"
        router
      >
        <el-menu-item v-for="m in menus" :key="m.path" :index="m.path">
          <el-icon><component :is="m.meta.icon" /></el-icon>
          <template #title>{{ m.meta.title }}</template>
        </el-menu-item>
      </el-menu>
    </el-aside>

    <el-container>
      <el-header class="header">
        <div class="header-left">
          <el-icon class="fold-btn" @click="collapsed = !collapsed">
            <component :is="collapsed ? 'Expand' : 'Fold'" />
          </el-icon>
          <el-breadcrumb separator="/">
            <el-breadcrumb-item>助农商城</el-breadcrumb-item>
            <el-breadcrumb-item>{{ route.meta.title }}</el-breadcrumb-item>
          </el-breadcrumb>
        </div>
        <el-dropdown @command="onCommand">
          <span class="user-info">
            <el-avatar :size="32" style="background:var(--color-primary)">{{ store.displayName.charAt(0) }}</el-avatar>
            <span class="name">{{ store.displayName }}</span>
            <el-tag v-if="store.isAdmin" size="small" type="success">管理员</el-tag>
            <el-icon><ArrowDown /></el-icon>
          </span>
          <template #dropdown>
            <el-dropdown-menu>
              <el-dropdown-item command="logout">退出登录</el-dropdown-item>
            </el-dropdown-menu>
          </template>
        </el-dropdown>
      </el-header>
      <el-main class="main">
        <router-view />
      </el-main>
    </el-container>
  </el-container>
</template>

<script setup>
import { ref, computed } from 'vue';
import { useRoute, useRouter } from 'vue-router';
import { useUserStore } from '@/store/user';
import { ElMessageBox } from 'element-plus';

const route = useRoute();
const router = useRouter();
const store = useUserStore();
const collapsed = ref(false);
const menus = computed(() => router.options.routes.find((r) => r.name === 'Layout').children);

async function onCommand(cmd) {
  if (cmd === 'logout') {
    await ElMessageBox.confirm('确认退出登录？', '提示', { type: 'warning' });
    store.logout();
    router.push('/login');
  }
}
</script>

<style scoped>
.layout { height: 100vh; }
.aside { background: #1b2e1d; transition: width .2s; overflow: hidden; }
.logo { height: 60px; line-height: 60px; color: #fff; font-size: 18px; font-weight: 700; text-align: center; border-bottom: 1px solid rgba(255,255,255,.08); white-space: nowrap; }
.el-menu { border-right: none; }
.header { background: #fff; display: flex; align-items: center; justify-content: space-between; box-shadow: 0 1px 6px rgba(0,0,0,.05); }
.header-left { display: flex; align-items: center; gap: 16px; }
.fold-btn { font-size: 20px; cursor: pointer; }
.user-info { display: flex; align-items: center; gap: 8px; cursor: pointer; }
.user-info .name { font-size: 14px; }
.main { background: var(--color-bg); padding: 20px; overflow-y: auto; }
</style>
