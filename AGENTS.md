# AGENTS.md — 汤臣一品社区平台

## 项目概述

汤臣一品高端社区平台（Tangchen Community），一个私密社区 Web 应用。采用邀请码注册机制，提供实时群聊、投票、二手交易、公告等功能。

- **技术栈**: Next.js 16.2.9 (App Router) + TypeScript + Tailwind CSS v4 + shadcn/ui
- **数据库**: SQLite (better-sqlite3) + Prisma ORM 7.8
- **认证**: NextAuth.js v5 (Credentials + JWT)
- **实时通信**: Socket.IO v4
- **UI 语言**: 简体中文

## 项目结构

```
src/
├── app/
│   ├── (auth)/          # 登录/注册（独立布局，无侧边栏）
│   │   ├── login/
│   │   └── register/
│   ├── (main)/          # 主应用（AppLayout 侧边栏布局）
│   │   ├── page.tsx            # 首页 Dashboard
│   │   ├── forum/              # 贴吧（列表/创建/详情/评论）
│   │   ├── market/             # 二手交易（列表/创建/详情）
│   │   ├── votes/              # 投票（列表/创建/详情/编辑）
│   │   ├── announcements/      # 公告（列表/详情/发布）
│   │   ├── chat/               # 群聊
│   │   ├── groups/             # 群组管理（列表/详情）
│   │   ├── join/[groupId]/     # 群组邀请链接落地页（自动加入并跳转群聊）
│   │   ├── profile/            # 个人中心（邀请码/昵称/密码）
│   │   └── admin/              # 管理后台（用户/群组/贴吧/二手/分类 5 个 tab）
│   ├── docs/                   # 使用文档页（公开访问，无需登录）
│   └── api/              # API 路由（RESTful）
├── components/
│   ├── layout/AppLayout.tsx    # 侧边栏 + 响应式导航
│   ├── providers/              # SessionProvider, ThemeProvider
│   ├── chat/                   # 聊天组件（GroupInfoDialog 等）
│   └── ui/                     # shadcn 基础组件
├── lib/
│   ├── auth.ts           # NextAuth 配置
│   ├── prisma.ts         # Prisma 客户端单例
│   ├── utils.ts          # 工具函数 + 常量（房号配置/分类/类型等）
│   └── types.ts          # TS 类型定义
├── hooks/useSocket.ts    # Socket.IO 客户端 Hook
└── proxy.ts              # Middleware（认证守卫 + 角色路由保护）
prisma/
├── schema.prisma         # 数据模型
├── seed.ts               # 种子数据（含默认 admin 账号）
├── add-admin.ts          # 命令行工具：补充/升级管理员账号
├── migrations/           # Prisma 迁移历史
└── dev.db                # SQLite 数据库文件
```

## 技术要点

### 数据库 (Prisma + SQLite)

- 单文件数据库 `prisma/dev.db`，通过 `better-sqlite3` 驱动
- 所有数据访问通过 `@/lib/prisma` 中的 `prisma` 单例
- Prisma 需要 `npx prisma generate` 生成客户端，`npx prisma db push` 同步 schema
- 不支持 Turbopack（因 better-sqlite3 原生模块）

### 认证 (NextAuth v5)

- **Provider**: Credentials（账号 + 密码登录，非手机号）
- **Session 策略**: JWT。未勾选「记住我」时 1 天过期；勾选后 30 天过期（`maxAge: 30 * 24 * 60 * 60`）
- Session 扩展字段: `id`, `account`, `roomNumber`, `roomArea`, `roomBuilding`, `roomUnit`, `role`, `status`, `nameUpdatedAt`（token 层还携带 `invitedBy`, `rememberMe`, `loginAt` 用于会话过期判断）
- 角色: `admin` > `committee` > `property` > `resident`（注册默认为 `resident`）
- API 中获取用户: `const session = await auth(); const userId = (session.user as any).id`
- 客户端: `const { data: session } = useSession(); const user = session?.user as any`

### 权限模型

- 管理类操作（删除他人评论/帖子/二手、发起投票、发布公告、分类管理）通常要求 `admin` 或 `committee` 角色
- 管理后台（`/admin`）仅 `admin` 可进入（middleware 强制）；业委会可在管理后台外执行上述管理类操作
- 物业（`property`）角色当前无特殊管理权限，等同居民
- 管理员不能修改自己的角色，也不能将任何人提升为 `admin`（仅可设为 `committee`/`property`/`resident`）

### Middleware 路由保护

`src/proxy.ts`:
- 公开路径（跳过认证）: `/login`, `/register`, `/api/`（整个 API 前缀，API 自行校验）, `/api/auth`, `/api/invite/verify`, `/uploads`, `/docs`, `/_next`, `/favicon.ico`
- `/admin` 路径仅 `admin` 角色可访问，其他角色重定向至 `/`

### 布局系统

- `(auth)` 路由组: `SessionProvider` 包裹，用于登录/注册
- `(main)` 路由组: `SessionProvider` + `AppLayout`（含 64px 宽侧边栏、移动端抽屉导航）
- 页面内容被 AppLayout 包裹在 `p-4 md:p-6 lg:p-8` 中

### 主题

- 深色/浅色双主题，默认深色
- ThemeProvider 通过 Context + localStorage 管理
- 主色调: 香槟金 `#d4af37`（深色）/ `#9b7407`（浅色）

### API 约定

- RESTful 风格，中文错误消息
- 响应格式: `{ message, data/vote/votes/..., ... }`
- 统一错误码: 401 未登录, 403 无权限, 404 不存在, 500 服务端错误

### 关键注意事项

1. **不要使用 Turbopack**: 开发时用 `npm run dev`（通过 `server.ts` 启动，非 `next dev --turbo`），因 better-sqlite3 原生模块兼容性
2. **服务端入口**: `server.ts`，同时启动 Next.js 和 Socket.IO
3. **Prisma Schema 变更后**: 必须运行 `npx prisma db push` 同步，再 `npx prisma generate` 重新生成客户端
4. **所有 UI 文案必须使用中文**
5. **投票编辑限制**: 一旦有人参与投票（`VoteRecord` 存在），API 层直接拒绝任何修改（不仅限选项/类型，而是整帖不可改）；创建者或 `admin` 可删除投票
6. **邀请码**: 8 位字符（`ABCDEFGHJKLMNPQRSTUVWXYZ23456789`，无易混字符），24 小时有效，不限制使用次数（多人可共用同一邀请码注册）
7. **房号注册名额**: 每个房号最多注册 2 个账号
8. **群组加入方式**: 三种入口（群组详情页按钮 / 群聊页切换群组时自动加入 `/join/[groupId]` 邀请链接），均调用 `POST /api/groups/[id]/join`。注意：join API 未校验 `isPublic` 字段，邀请制群组目前也能直接加入
9. **昵称修改冷却**: 30 天内只能改一次（`nameUpdatedAt` 记录）

## 常用命令

```bash
npm run dev          # 启动开发服务器 (npx tsx server.ts，同时起 Next.js + Socket.IO)
npm run build        # 生产构建
npm run start        # 生产启动 (node server.ts)
npm run lint         # ESLint 检查
npx prisma db push   # 同步数据库 schema 到 SQLite
npx prisma generate  # 重新生成 Prisma 客户端
npx prisma studio    # 打开 Prisma 数据浏览器
npm run db:seed      # 初始化种子数据 (npx tsx prisma/seed.ts，含默认 admin/admin123)
npx tsx prisma/add-admin.ts  # 命令行补充/升级管理员账号
```

## 部署

- 目标平台: 自有服务器（支持 Node.js 自定义服务器的 Linux/Windows 服务器）
- 启动方式: `npm run dev`（通过 `server.ts` 同时启动 Next.js 和 Socket.IO）
- 文件上传存放于 `public/uploads/`
- 数据库: 本地 SQLite 文件 `prisma/dev.db`
- 环境变量见 `.env`（AUTH_SECRET, DATABASE_URL 等）
- 生产环境建议使用 PM2 或类似进程管理工具守护 `server.ts`
