---
name: deploy-to-vercel
overview: 将汤臣一品社区平台从本地 SQLite+自定义服务器改造为 Vercel 可部署版本：迁移 PostgreSQL、移除 Socket.IO 自定义服务器、文件上传改用 Cloudinary、配置 Vercel 部署。
design:
  architecture:
    framework: react
    component: shadcn
  styleKeywords:
    - 无设计改动
  fontSystem:
    fontFamily: PingFang SC
    heading:
      size: 20px
      weight: 600
    subheading:
      size: 16px
      weight: 500
    body:
      size: 14px
      weight: 400
  colorSystem:
    primary:
      - "#d4af37"
    background:
      - "#0a0a0a"
    text:
      - "#ffffff"
    functional:
      - "#22c55e"
      - "#ef4444"
todos:
  - id: migrate-prisma-schema
    content: 修改 prisma/schema.prisma：provider 从 sqlite 改为 postgresql
    status: completed
  - id: update-prisma-client
    content: 修改 src/lib/prisma.ts 和 prisma/seed.ts：移除 better-sqlite3 适配器，使用标准 PrismaClient
    status: completed
    dependencies:
      - migrate-prisma-schema
  - id: update-package-json
    content: 更新 package.json：移除 better-sqlite3 依赖，修改 build/start scripts
    status: completed
    dependencies:
      - update-prisma-client
  - id: update-next-config
    content: 修改 next.config.ts：移除 serverExternalPackages 中的 SQLite 相关配置
    status: completed
  - id: remove-server-ts
    content: 删除 server.ts 自定义服务器文件
    status: completed
  - id: setup-cloudinary
    content: 安装 cloudinary SDK，创建 src/lib/cloudinary.ts 封装上传函数
    status: completed
  - id: update-upload-routes
    content: 修改三个上传 API 路由（market/chat/forum）：将 fs.writeFile 改为 Cloudinary 上传
    status: completed
    dependencies:
      - setup-cloudinary
  - id: test-local-neon
    content: 本地连接 Neon PostgreSQL，运行 prisma db push 和 seed 验证数据库迁移
    status: completed
    dependencies:
      - update-prisma-client
  - id: commit-and-deploy
    content: 提交代码至 GitHub，在 Vercel 导入项目并配置环境变量完成部署
    status: completed
    dependencies:
      - update-upload-routes
      - test-local-neon
---

## 产品概述

将汤臣一品社区平台从本地开发环境部署到 Vercel 生产环境。

## 核心任务

1. **数据库迁移**：SQLite 迁移至 PostgreSQL（使用 Neon 云数据库）
2. **移除自定义服务器**：删除 server.ts，Socket.IO 聊天功能降级为轮询模式（代码已有降级逻辑）
3. **文件上传改造**：本地 fs.writeFile 改为 Cloudinary 云存储
4. **Vercel 部署配置**：环境变量、构建命令、项目连接

## 功能影响说明

- 实时聊天功能在 Vercel 上将通过每 3 秒轮询获取消息（已有降级逻辑，见 chat/page.tsx 第 107-112 行），非真正实时
- 所有图片上传将存储至 Cloudinary（免费 25GB），返回 https 链接
- 数据库从本地 SQLite 文件改为 Neon PostgreSQL（免费 512MB，支持 Serverless 连接）

## 技术栈

**现有栈**：Next.js 16.2.9 + TypeScript + Prisma ORM + better-sqlite3 + Socket.IO + Tailwind CSS v4 + shadcn/ui

**部署目标栈**：

- 数据库：Neon PostgreSQL（与 Vercel 深度集成，免费层足够用）
- 文件存储：Cloudinary（免费 25GB 存储和流量）
- 部署平台：Vercel（Next.js 原生支持）
- 实时通信：轮询降级（每 3 秒拉取消息，已有实现）

## 实现方案

### 步骤 1：数据库迁移 SQLite → PostgreSQL

**1.1 修改 prisma/schema.prisma**

- 将 `provider = "sqlite"` 改为 `provider = "postgresql"`
- Prisma schema 中的字段类型（uuid()、now()、cuid()）在 PostgreSQL 中完全兼容，无需改动字段定义

**1.2 修改 src/lib/prisma.ts**

- 移除 `PrismaBetterSqlite3` 适配器的导入和实例化
- 直接使用 `new PrismaClient()`，无需 adapter

**1.3 修改 prisma/seed.ts**

- 同样移除 `PrismaBetterSqlite3` 适配器
- 使用标准 `new PrismaClient()`

**1.4 更新 package.json**

- 移除依赖：`better-sqlite3`、`@prisma/adapter-better-sqlite3`
- 修改 scripts：`"build": "prisma generate && next build"`，`"start": "next start"`

**1.5 修改 next.config.ts**

- 移除 `serverExternalPackages` 数组（PostgreSQL 无需原生模块外部化）

### 步骤 2：移除自定义服务器

**2.1 删除 server.ts**

- Vercel 不支持自定义 Node.js 服务器，直接删除

**2.2 Socket.IO 处理**

- `useSocket` hook 中的 Socket.IO 连接会在 Vercel 上自动失败（无法连接到 /api/socketio）
- `chat/page.tsx` 第 107-112 行已有轮询降级逻辑：`if (!activeGroupId || connected) return;` — 当 connected 为 false 时，轮询 interval 会启动
- 无需大幅修改聊天逻辑，Socket.IO 连接失败是预期行为

**2.3 注意事项**

- `chat/page.tsx` 中 `connected` 状态会影响 UI 显示（第 268 行显示"连接中..."），可以保留或改为显示"轮询模式"
- `onlineUsers` 功能在 Vercel 上不可用（依赖 Socket.IO 在线追踪），`GroupInfoDialog` 组件中的在线用户列表会始终为空

### 步骤 3：文件上传改造 fs → Cloudinary

**3.1 安装依赖**

```
npm install cloudinary
```

**3.2 创建 src/lib/cloudinary.ts**

- 封装 `uploadToCloudinary(file: File, folder: string): Promise<string>` 函数
- 使用 Cloudinary Node.js SDK 的 `uploader.upload()` API
- 需要将 File 转为 buffer 或 base64

**3.3 修改三个上传 API 路由**

- `src/app/api/upload/route.ts`（二手市场，多张图片）
- `src/app/api/upload/chat/route.ts`（聊天，单张图片）
- `src/app/api/upload/forum/route.ts`（论坛，单张图片）

每个文件的改动：

- 移除 `fs/promises` 和 `path` 的导入
- 移除 `writeFile`、`mkdir` 调用
- 改为调用 `uploadToCloudinary(file, "tangchen-market")` 等
- 返回 Cloudinary 的 `secure_url`（https 链接）

**3.4 图片 URL 兼容性**

- 现有数据库中存储的图片路径是 `/uploads/market/xxx.jpg` 等相对路径
- 迁移后新上传的图片使用 Cloudinary https 链接
- 旧图片在 Vercel 上无法访问（文件系统是临时的）
- 建议：迁移前将所有本地图片手动上传至 Cloudinary，或接受旧图片丢失

### 步骤 4：Vercel 配置

**4.1 构建命令**
在 Vercel 项目设置中设置 Build Command：

```
prisma generate && next build
```

**4.2 环境变量**（在 Vercel 控制台配置）

| 变量名 | 说明 |
| --- | --- |
| `DATABASE_URL` | Neon PostgreSQL 连接字符串 |
| `AUTH_SECRET` | 与本地相同（tangchen-community-secret-key-2026） |
| `AUTH_URL` | https://your-app.vercel.app |
| `NEXT_PUBLIC_APP_URL` | https://your-app.vercel.app |
| `CLOUDINARY_CLOUD_NAME` | Cloudinary Dashboard 获取 |
| `CLOUDINARY_API_KEY` | Cloudinary Dashboard 获取 |
| `CLOUDINARY_API_SECRET` | Cloudinary Dashboard 获取 |


**4.3 Prisma 生成**
Vercel 构建时需要运行 `prisma generate`，确保 Build Command 中包含此步骤。

## 实施注意事项

**性能考虑**：

- 聊天轮询每 3 秒一次，Vercel Serverless Functions 有执行次数限制（Hobby 计划每月 100GB-hrs 计算时间）
- 对于小规模社区（< 100 用户），轮询方案完全够用

**向后兼容**：

- 保留 `useSocket` hook 的接口不变，仅修改内部实现
- 聊天页面无需大幅重构

**数据库迁移策略**：

- 本地测试：修改 `.env` 的 `DATABASE_URL` 为 Neon 连接字符串，运行 `npx prisma db push`
- 运行 `npx tsx prisma/seed.ts` 初始化数据
- 推送至 GitHub，Vercel 自动部署

**Blast Radius 控制**：

- 所有改动集中在数据库层、文件上传层和服务器入口，不影响现有业务逻辑
- 可以先在本地用 Neon 数据库连接测试，确认无误再推送

本次部署不涉及 UI 改动，无需设计调整。

若聊天页面需要提示用户"当前为轮询模式，消息可能有延迟"，可考虑在聊天头部增加一个小提示，但这属于微小 UX 改进，不在本部署计划范围内。

## Agent Extensions

### MCP

- **Cloud Studio Sandbox**
- Purpose: 提供云端预览和测试环境，用于验证部署后的应用是否正常工作
- Expected outcome: 创建一个临时工作空间，上传修改后的代码，运行构建和启动命令，生成预览链接供验证

### Skill

- **next-best-practices**
- Purpose: 确保 Next.js 代码改动符合最佳实践，特别是 API Routes、环境变量使用、SSR/SSG 边界等
- Expected outcome: 审查所有修改后的 API 路由和配置，确保符合 Vercel 部署要求