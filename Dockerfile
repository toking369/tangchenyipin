# ===========================================
# 汤臣一品社区平台 - Dockerfile
# 多阶段构建：builder 阶段编译，runner 阶段运行
# ===========================================

# --- 构建阶段 ---
FROM node:24-alpine AS builder
WORKDIR /app

# 切换到国内镜像源（官方源在大陆网络下极慢/不稳定）
RUN sed -i 's|dl-cdn.alpinelinux.org|mirrors.tuna.tsinghua.edu.cn|g' /etc/apk/repositories

# 安装构建依赖（better-sqlite3 需要编译工具）
RUN apk add --no-cache python3 make g++

# 复制依赖描述文件
COPY package.json package-lock.json ./
# 使用淘宝 npm 镜像加速
RUN npm config set registry https://registry.npmmirror.com && npm ci

# 复制全部源码
COPY . .

# 生成 Prisma 客户端（构建期仅需占位 DATABASE_URL，prisma.config.ts 要求该变量存在）
ENV DATABASE_URL="file:/app/data/dev.db"
RUN npx prisma generate

# 构建 Next.js 应用
RUN npm run build


# --- 运行阶段 ---
FROM node:24-alpine AS runner
WORKDIR /app

ENV NODE_ENV=production

# 切换到国内镜像源
RUN sed -i 's|dl-cdn.alpinelinux.org|mirrors.tuna.tsinghua.edu.cn|g' /etc/apk/repositories

# better-sqlite3 运行时依赖
RUN apk add --no-cache dumb-init

# 按顺序复制：先目录结构，再完整 node_modules（覆盖 .prisma 等）
COPY --from=builder /app/public ./public
COPY --from=builder /app/.next ./.next
COPY --from=builder /app/prisma ./prisma
COPY --from=builder /app/package.json ./
COPY --from=builder /app/server.ts ./
COPY --from=builder /app/next.config.ts ./
COPY --from=builder /app/postcss.config.mjs ./
COPY --from=builder /app/tsconfig.json ./
COPY --from=builder /app/prisma.config.ts ./
COPY --from=builder /app/node_modules ./node_modules

# 创建数据/上传目录并授权
RUN mkdir -p /app/public/uploads /app/data && chown -R node:node /app/public/uploads /app/data /app/prisma

# 复制启动脚本（db push + seed + server）
COPY docker-entrypoint.sh /app/docker-entrypoint.sh
RUN chmod +x /app/docker-entrypoint.sh

# 切换到非 root 用户
USER node

EXPOSE 3000

# 健康检查（start-period 30s 给首次建表+seed+Next 预热留时间）
HEALTHCHECK --interval=30s --timeout=5s --start-period=30s --retries=3 \
  CMD wget -qO- http://localhost:3000/ || exit 1

# dumb-init 避免僵尸进程，entrypoint 脚本初始化 DB 后启动 server.ts
ENTRYPOINT ["dumb-init", "--"]
CMD ["/app/docker-entrypoint.sh"]
