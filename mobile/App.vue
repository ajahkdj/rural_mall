<script setup>
import { onLaunch } from '@dcloudio/uni-app';

onLaunch(() => {
  console.log('助农商城启动');
});
</script>

<style>
/* 全局样式：主题色变量与通用类 */
page {
  --color-primary: #2e7d32;
  --color-accent: #ef6c00;
  background: #f5f7f5;
  color: #263238;
  font-family: -apple-system, 'PingFang SC', 'Microsoft YaHei', sans-serif;
}
.price { color: #e53935; font-weight: 700; }
.muted { color: #90a4ae; font-size: 24rpx; }
.card { background: #fff; border-radius: 16rpx; padding: 24rpx; margin: 20rpx; box-shadow: 0 4rpx 20rpx rgba(0,0,0,.04); }
.btn-primary { background: var(--color-primary); color: #fff; border-radius: 44rpx; }
</style>
