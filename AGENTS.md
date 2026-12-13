# AGENTS.md — 乡村振兴助农商城

> 本文件用于 Codex / AI 编程助手快速理解本仓库的结构、约定与运行方式。请在修改代码前先阅读。

## 项目概览

「乡村振兴助农商城」是一个前后端分离的助农电商 demo，包含三个可独立运行的部分：

| 目录 | 说明 | 技术栈 |
|---|---|---|
| `server/` | Express REST API | Node 18+ · Express 4 · mysql2 / JSON 内存库 · JWT · bcryptjs |
| `admin/` | PC 管理后台 | Vue 3 · Vite · Element Plus · Pinia · Vue Router 4 · Axios |
| `mobile/` | 移动端 App / H5 / 小程序 | uni-app（Vue 3）· Pinia · uni.request 封装 |
| `docs/` | 设计、接口、测试、合规文档 | Markdown |
| `database/` | MySQL 建表与种子 SQL | SQL |

## 快速运行

```bash
# 1) 后端（默认 JSON 内存库，零配置，端口 3000）
cd server && npm install && npm start

# 2) PC 管理端（端口 5173，已配置 /api 代理到 3000）
cd admin && npm install && npm run dev

# 3) 移动端（二选一）
#  A. HBuilderX 直接打开 mobile 目录 → 运行到浏览器/小程序（推荐）
#  B. CLI 构建 H5：
cd mobile && npm install && npm run dev:h5
```

演示账号：`admin / 123456`（管理员）、`user / 123456`（普通用户）。

## 关键约定（修改代码必须遵循）

1. **统一响应结构**：所有接口返回 `{ code, message, data, total? }`，`code=200` 表示成功。前端 `request` 层已统一拆壳。
2. **分层架构**：后端严格 `routes → controllers → services → db`，不要把 SQL 写进 controller。
3. **参数化查询**：所有数据库访问使用 `?` 占位符，禁止字符串拼接 SQL。
4. **数据驱动切换**：`server/db/index.js` 依据 `DB_DRIVER` 在 `json.js`（默认）与 `mysql.js` 之间切换，两者方法签名必须保持一致；新增方法要同步实现两份。
5. **敏感字段脱敏**：手机号等经 `server/utils/mask.js` 脱敏后再返回前端。
6. **分页上限**：`size` 默认 10，上限 50（见 `server/middlewares/validate.js`）。
7. **限流**：全局 IP 每分钟 120 次，超出返回 429。
8. **移动端组件**：只用 `view/text/image/scroll-view/swiper` 等 uni-app 内置组件，禁止 `div/span/img`；样式单位用 `rpx`。
9. **主题色**：主色 `#2e7d32`（助农绿），强调色 `#ef6c00`（橙），金额红 `#e53935`。勿硬编码其他颜色。
10. **图片路径**：商品 `cover` 字段形如 `images/apple.svg`；PC 端拼接为 `/images/...`（`admin/public/images`），移动端拼接为 `/static/images/...`。

## 常用修改入口

- 新增接口：`server/routes/index.js` 加路由 → `server/controllers/index.js` 加处理 → `server/services/*` 写业务 → `server/db/{json,mysql}.js` 补数据方法。
- 新增页面：PC 端放 `admin/src/views/`，在 `admin/src/router/index.js` 注册；移动端放 `mobile/pages/`，在 `mobile/pages.json` 注册。
- 新增接口调用：PC 端在 `admin/src/api/`，移动端在 `mobile/api/`。
- 新增素材：放 `assets/images/`，并同步复制到 `admin/public/images/` 与 `mobile/static/images/`。

## 注意事项

- 前端 token 使用 AES 加密后持久化（`admin/src/store/user.js`），仅提高门槛，生产环境仍必须使用 HTTPS。
- 本项目为课程作业，所有图片素材为 AI 生成，仅用于教学演示，详见 `docs/05-素材来源与授权清单.md`。
