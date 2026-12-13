import { createRouter, createWebHistory } from 'vue-router';
import { useUserStore } from '@/store/user';

const routes = [
  { path: '/login', name: 'Login', component: () => import('@/views/Login.vue'), meta: { title: '登录', public: true } },
  {
    path: '/',
    name: 'Layout',
    component: () => import('@/layout/index.vue'),
    redirect: '/dashboard',
    children: [
      { path: 'dashboard', name: 'Dashboard', component: () => import('@/views/Dashboard.vue'), meta: { title: '首页概览', icon: 'DataLine' } },
      { path: 'products', name: 'Products', component: () => import('@/views/ProductList.vue'), meta: { title: '商品管理', icon: 'Goods' } },
      { path: 'categories', name: 'Categories', component: () => import('@/views/CategoryList.vue'), meta: { title: '分类管理', icon: 'Grid' } },
      { path: 'orders', name: 'Orders', component: () => import('@/views/OrderList.vue'), meta: { title: '订单管理', icon: 'List' } },
    ],
  },
];

const router = createRouter({
  history: createWebHistory(),
  routes,
});

// 路由守卫：token 过期校验 + 登录拦截
router.beforeEach((to) => {
  const store = useUserStore();
  if (to.meta.public) return true;
  if (!store.token || store.checkExpired()) {
    return { path: '/login', query: { redirect: to.fullPath } };
  }
  return true;
});

export default router;
