# AGENTS.md — 汤臣一品社区平台

## 项目概述

汤臣一品高端社区平台（Tangchen Community），一个私密社区 Web 应用。采用邀请码注册机制，提供贴吧讨论、小区活动、二手交易等功能。

- **技术栈**: Next.js 16.2.9 (App Router) + TypeScript + Tailwind CSS v4 + shadcn/ui
- **数据库**: SQLite (better-sqlite3) + Prisma ORM 7.8
- **认证**: NextAuth.js v5 (Credentials + JWT)
- **UI 语言**: 简体中文

## 项目结构

```
src/
├── app/
│   ├── (auth)/          # 登录/注册（独立布局，无侧边栏）
│   │   ├── login/
│   │   └── register/
│   ├── (main)/          # 主应用（AppLayout 侧边栏布局）
│   │   ├── page.tsx            # 首页 Dashboard（数据驱动，管理员区分）
│   │   ├── forum/              # 贴吧（列表/创建/详情/评论）
│   │   ├── market/             # 二手交易（列表/创建/详情）
│   │   ├── activities/         # 小区活动（列表/详情/接龙报名/创建）
│   │   ├── profile/            # 个人中心（弹窗式修改昵称/密码）
│   │   └── admin/              # 管理后台（用户/贴吧/二手/分类 4 个 tab）
│   ├── docs/                   # 使用文档页（公开访问，无需登录）
│   └── api/              # API 路由（RESTful）
├── components/
│   ├── CopyButton.tsx    # 通用复制按钮（带 toast 反馈）
│   ├── layout/AppLayout.tsx    # 侧边栏 + 响应式导航
│   ├── providers/              # SessionProvider, ThemeProvider
│   └── ui/                     # shadcn 基础组件
├── lib/
│   ├── auth.ts           # NextAuth 配置
│   ├── prisma.ts         # Prisma 客户端单例
│   ├── utils.ts          # 工具函数 + 常量（房号配置/分类/类型等）
│   └── types.ts          # TS 类型定义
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

### 服务端入口 (`server.ts`)

- Next.js 自定义服务器，仅启动 Next.js HTTP server（已移除 Socket.IO）
- 同时提供 `/uploads` 静态文件读取，绕过 Next 的静态文件服务以支持运行时上传
- 通过 `npx tsx server.ts` 同时启动（开发/生产都可）

### 认证 (NextAuth v5)

- **Provider**: Credentials（账号 + 密码登录，非手机号）
- **Session 策略**: JWT。未勾选「记住我」时 1 天过期；勾选后 30 天过期（`maxAge: 30 * 24 * 60 * 60`）
- Session 扩展字段: `id`, `account`, `roomNumber`, `roomArea`, `roomBuilding`, `roomUnit`, `role`, `status`, `nameUpdatedAt`（token 层还携带 `invitedBy`, `rememberMe`, `loginAt` 用于会话过期判断）
- 角色: `admin` > `committee` > `property` > `resident`（注册默认为 `resident`）
- API 中获取用户: `const session = await auth(); const userId = (session.user as any).id`
- 客户端: `const { data: session } = useSession(); const user = session?.user as any`

### 权限模型

- 管理类操作（删除他人评论/帖子/二手、分类管理）通常要求 `admin` 或 `committee` 角色
- 管理后台（`/admin`）仅 `admin` 可进入（middleware 强制）；业委会可在管理后台外执行上述管理类操作
- 物业（`property`）角色当前无特殊管理权限，等同居民
- 管理员不能修改自己的角色，也不能将任何人提升为 `admin`（仅可设为 `committee`/`property`/`resident`）
- **首页「注册居民」数据卡仅 admin 可见**：非管理员跳过 `prisma.user.count` 查询（用 `Promise.resolve(0)` 短路）；网格列数从 `lg:grid-cols-4` 动态切换为 `lg:grid-cols-3`；「个人中心」快捷入口 stat 文案也按角色区分（admin 显示居民数，其他角色显示「邀请好友」）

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

### 首页 Dashboard（`src/app/(main)/page.tsx`）

服务端组件（`async` + `auth()`），基于最新数据实时渲染：
1. **欢迎横幅** — 时段问候（早上好/下午好/晚上好/夜深了）+ 渐变头像 + 房号徽章 + 日期 + 今日数据徽章
2. **数据统计** — 4 张卡片：注册居民、社区帖子、报名活动、在售二手
   - 每张卡独立配色（amber / rose / emerald / sky）
   - 管理员与非管理员的网格列数动态调整（详见「权限模型」节）
3. **主体两栏** — 左 2/3 为「最新贴吧」（5 条帖子，含渐变头像、分类 chip、评论数），右 1/3 上下分布「即将开始活动」（3 条）与「最新二手」（4 条）
4. **快速入口** — 4 张彩色图标卡片（贴吧 / 二手 / 活动 / 个人中心）
5. **底部** — 我的邀请码（金色大字 + 复制按钮）+ 文档入口

所有数据查询通过 `Promise.all` 并行执行。

### 个人中心（`src/app/(main)/profile/page.tsx`）

客户端组件（`"use client"`），布局为：
1. **个人信息卡片** — 顶部装饰渐变 + 大尺寸渐变头像 + 角色徽章 + 房号 / 加入日期 / 已邀请数；底部 2 列操作栏（`grid-cols-2 + gap-px bg-border`）直接触发「修改昵称 / 修改密码」弹窗
2. **邀请卡片** — 大尺寸二维码（120px）+ 邀请码 + 有效期 + 重新生成按钮
3. **已邀请邻居** — 渐变小头像列表（仅当 `invitedUsers.length > 0` 时渲染）

页面内含三个客户端弹窗组件：
- **Modal**：通用居中弹窗（ESC 关闭 / 点背景关闭 / 锁定 body 滚动 / 淡入 + 缩放入场动画）
- **EditNameDialog**：修改昵称，含实时长度校验（2-12 字）、30 天冷却提示、Enter 键提交、字数计数
- **EditPasswordDialog**：修改密码，含三栏（当前 / 新 / 确认）+ 5 段密码强度指示器（弱 / 较弱 / 中等 / 良好 / 强）+ 一致性校验 + 不能与旧密码相同

头像配色按用户名稳定映射 10 种渐变色（`avatarGradient()` 工具函数，hash 取模）。

### 关键组件

- **`src/components/CopyButton.tsx`**：通用复制按钮，自动 fallback 到 `document.execCommand` 兼容非安全上下文；带 toast 反馈和「已复制」状态切换（1.5s 后恢复）。

### 关键注意事项

1. **不要使用 Turbopack**: 开发时用 `npm run dev`（通过 `server.ts` 启动，非 `next dev --turbo`），因 better-sqlite3 原生模块兼容性
2. **服务端入口**: `server.ts`，启动 Next.js 自定义 HTTP 服务器，同时提供 `/uploads` 运行时静态文件读取
3. **Prisma Schema 变更后**: 必须运行 `npx prisma db push` 同步，再 `npx prisma generate` 重新生成客户端
4. **所有 UI 文案必须使用中文**
5. **邀请码**: 8 位字符（`ABCDEFGHJKLMNPQRSTUVWXYZ23456789`，无易混字符），24 小时有效，不限制使用次数（多人可共用同一邀请码注册）
6. **房号注册名额**: 每个房号最多注册 2 个账号
7. **昵称修改冷却**: 30 天内只能改一次（`nameUpdatedAt` 记录）；前端通过 `daysLeft = 30 - daysSinceLastUpdate` 计算并显示冷却天数
8. **首页统计权限**: 「注册居民」数据卡仅 admin 可见；其他角色查询时用 `Promise.resolve(0)` 短路，避免无谓的数据库 IO
9. **个人中心操作**: 修改昵称 / 密码统一走 Modal 弹窗（不在页面直接展示输入框）；弹窗组件位于同文件内（`EditNameDialog` / `EditPasswordDialog`），不要拆出去

## 常用命令

```bash
npm run dev          # 启动开发服务器 (npx tsx server.ts，启动 Next.js 自定义服务器)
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
- 启动方式: `npm run dev`（通过 `server.ts` 启动 Next.js 自定义 HTTP 服务器）
- 文件上传存放于 `public/uploads/`
- 数据库: 本地 SQLite 文件 `prisma/dev.db`
- 环境变量见 `.env`（AUTH_SECRET, DATABASE_URL 等）
- 生产环境建议使用 PM2 或类似进程管理工具守护 `server.ts`