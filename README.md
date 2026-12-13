# 乡村振兴助农商城

> 综合实战项目 —— AIGC 驱动的跨平台助农电商应用
> 选题方向：乡村振兴助农商城 / 农产品展示与订购 / 商品管理、购物车、订单

一个前后端分离的全栈项目，包含 **Express 后端服务**、**Vue 3 + Element Plus PC 管理端**、**uni-app 移动端**，共用同一套 RESTful 接口。项目内置模拟数据降级方案，**无需 MySQL 也可直接运行演示**。

## 技术栈
| 层 | 技术 |
|---|---|
| 后端 | Node.js + Express 4 + mysql2（支持 JSON 内存库降级）/ JWT / bcryptjs / crypto-js / express-rate-limit |
| PC 管理端 | Vue 3 + Vite + Element Plus + Vue Router 4 + Pinia（持久化）+ Axios |
| 移动端 | uni-app（Vue 3）+ Pinia + uni.request 封装 + 条件编译 |
| 数据库 | MySQL 8（可选）/ 内置 JSON 内存库（默认） |
| 测试 | Vitest + Supertest |

## 目录结构

```
乡村振兴助农商城/
├── docs/                    # 设计与测试文档（需求说明书/接口文档/测试报告/合规声明等）
├── database/                # MySQL 建表与种子数据 SQL
├── server/                  # Express 后端（config/db/middlewares/utils/services/controllers/routes）
├── admin/                   # Vue 3 PC 管理端
├── mobile/                  # uni-app 移动端
├── assets/images/           # AIGC 生成的农产品图片素材
├── .lingma/rules            # 前后端共用编码规范
└── README.md
```

## 导入 AI 编程工具（Codex / Cursor 等）

本仓库根目录提供 `AGENTS.md`，AI 编程工具（Codex CLI / Codex 扩展等）打开项目时会自动读取，快速理解结构与约定。

1. 解压本压缩包到任意目录；
2. 用 Codex / Cursor 打开**项目根目录**（含 `AGENTS.md`、`README.md`）；
3. 各子项目分别 `npm install`（后端 / PC 端 / 移动端），即可按 `AGENTS.md` 与下方命令运行。

## 快速开始

### 1. 启动后端（默认 JSON 内存库，零配置）

```bash
cd server
npm install
npm start
# 服务运行于 http://localhost:3000
# 健康检查：http://localhost:3000/api/health
```

> 默认使用内置 JSON 内存库，预置 12 个农产品与管理员账号，开箱即用。
> 如需切换 MySQL：复制 `.env.example` 为 `.env`，设置 `DB_DRIVER=mysql` 并填好数据库信息，先执行 `database/init.sql` 与 `database/seed.sql`。

**演示账号**：管理员 `admin / 123456`，普通用户 `user / 123456`

### 2. 启动 PC 管理端

```bash
cd admin
npm install
npm run dev
# 访问 http://localhost:5173
```

### 3. 启动移动端（uni-app）

**方式 A（推荐，HBuilderX）**：用 HBuilderX 打开 `mobile` 目录 → 运行到浏览器 / 微信小程序 / App。
**方式 B（命令行构建 H5）**：
```bash
cd mobile
npm install
npm run dev:h5      # 开发预览（端口 8080，已配置 /api 代理）
# 或 npm run build:h5 打包到 dist/build/h5
```
> H5 端开发代理已在 `manifest.json` 中配置，指向 `http://localhost:3000`。

## 核心功能

- **商品管理**：分页列表、关键字/分类筛选、新增、编辑、删除、库存预警
- **购物车**：加入购物车、数量增减、勾选、清空、合并下单
- **订单**：确认订单、下单扣库存、订单列表、状态流转、取消订单
- **用户认证**：登录/JWT、token 加密持久化、过期校验、权限拦截
- **数据与合规**：参数化查询、敏感字段脱敏、统一响应结构、分页上限、接口限流

## 接口一览

| 模块 | 方法 | 路径 | 说明 |
|---|---|---|---|
| 认证 | POST | /api/auth/login | 登录 |
| 认证 | GET | /api/auth/profile | 当前用户 |
| 商品 | GET | /api/products | 商品列表（分页/搜索/分类）|
| 商品 | GET | /api/products/:id | 商品详情 |
| 商品 | POST | /api/products | 新增商品（管理员）|
| 商品 | PUT | /api/products/:id | 编辑商品（管理员）|
| 商品 | DELETE | /api/products/:id | 删除商品（管理员）|
| 分类 | GET | /api/categories | 分类列表 |
| 购物车 | GET | /api/cart | 我的购物车 |
| 购物车 | POST | /api/cart | 加入购物车 |
| 购物车 | PUT | /api/cart/:id | 修改数量 |
| 购物车 | DELETE | /api/cart/:id | 删除条目 |
| 订单 | POST | /api/orders | 提交订单 |
| 订单 | GET | /api/orders | 我的订单 |
| 订单 | PUT | /api/orders/:id/cancel | 取消订单 |

完整接口文档见 [docs/02-接口文档.md](./docs/02-接口文档.md)。

## 文档

- [01-需求与设计说明书](./docs/01-需求与设计说明书.md)
- [02-接口文档](./docs/02-接口文档.md)
- [03-接口自测报告](./docs/03-接口自测报告.md)
- [04-测试报告](./docs/04-测试报告.md)
- [05-素材来源与授权清单](./docs/05-素材来源与授权清单.md)
- [06-AI使用声明](./docs/06-AI使用声明.md)
- [07-提示词记录](./docs/07-提示词记录.md)

## 合规说明

本项目为课程大作业，所有图片素材由 AIGC 工具生成，仅用于教学演示，详见素材清单。你所看到的这份 README 与项目代码由 AI 辅助生成，人工已完成审查、测试与调整，详见 AI 使用声明。
