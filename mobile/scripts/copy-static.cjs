// 构建后把 static 目录复制到 H5 产物，确保 /static/... 资源可访问（跨平台）
const fs = require('fs');
const path = require('path');

const root = __dirname + '/..';
const src = path.join(root, 'static');
const dest = path.join(root, 'dist', 'build', 'h5', 'static');

if (fs.existsSync(src)) {
  fs.cpSync(src, dest, { recursive: true });
  console.log('[copy-static] 已复制 static -> dist/build/h5/static');
} else {
  console.warn('[copy-static] 未找到 static 目录，跳过');
}
