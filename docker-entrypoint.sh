#!/bin/sh
set -e

echo ">>> 同步数据库 schema (prisma db push)..."
npx prisma db push --accept-data-loss

echo ">>> 执行 seed (幂等: admin 账号 / 默认分类 / 邀请码)..."
npx tsx prisma/seed.ts

echo ">>> 启动 Next.js + Socket.IO..."
exec npx tsx server.ts
