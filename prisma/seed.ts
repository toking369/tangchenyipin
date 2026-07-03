import "dotenv/config";
import { PrismaBetterSqlite3 } from "@prisma/adapter-better-sqlite3";
import { PrismaClient } from "@prisma/client";
import bcrypt from "bcryptjs";

const adapter = new PrismaBetterSqlite3({
  url: process.env.DATABASE_URL!,
});
const prisma = new PrismaClient({ adapter });

function generateInviteCode(): string {
  const chars = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
  let code = "";
  for (let i = 0; i < 10; i++) {
    code += chars[Math.floor(Math.random() * chars.length)];
  }
  return code;
}

async function main() {
  const password = await bcrypt.hash("admin123", 12);

  // 1. 创建管理员
  const admin = await prisma.user.upsert({
    where: { account: "admin" },
    update: {
      role: "admin",
      status: "active",
      password,
    },
    create: {
      name: "管理员",
      account: "admin",
      password,
      roomArea: "",
      roomBuilding: 0,
      roomUnit: "",
      roomNumber: "",
      role: "admin",
      status: "active",
    },
  });

  console.log("✅ 管理员账号创建成功！");
  console.log("   登录账号: admin");
  console.log("   登录密码: admin123");

  // 2. 导入默认分类数据
  const defaultCategories = [
    { key: "discussion", name: "讨论", scope: "forum_type", sortOrder: 0 },
    { key: "help", name: "求助", scope: "forum_type", sortOrder: 1 },
    { key: "share", name: "分享", scope: "forum_type", sortOrder: 2 },
    { key: "activity", name: "活动", scope: "forum_type", sortOrder: 3 },
    { key: "suggestion", name: "建议", scope: "forum_type", sortOrder: 4 },
    { key: "feedback", name: "功能建议", scope: "forum_category", sortOrder: 0 },
    { key: "carpool", name: "顺风车", scope: "forum_category", sortOrder: 1 },
    { key: "daily", name: "生活闲聊", scope: "forum_category", sortOrder: 2 },
    { key: "help", name: "邻里互助", scope: "forum_category", sortOrder: 3 },
    { key: "suggestion", name: "社区建议", scope: "forum_category", sortOrder: 4 },
    { key: "activity", name: "活动组织", scope: "forum_category", sortOrder: 5 },
    { key: "food", name: "美食分享", scope: "forum_category", sortOrder: 6 },
    { key: "pet", name: "宠物天地", scope: "forum_category", sortOrder: 7 },
    { key: "fitness", name: "运动健身", scope: "forum_category", sortOrder: 8 },
    { key: "kids", name: "育儿交流", scope: "forum_category", sortOrder: 9 },
    { key: "home", name: "装修家居", scope: "forum_category", sortOrder: 10 },
    { key: "tech", name: "数码科技", scope: "forum_category", sortOrder: 11 },
    { key: "plant", name: "种植园艺", scope: "forum_category", sortOrder: 12 },
    { key: "other", name: "其他", scope: "forum_category", sortOrder: 13 },
    { key: "sell", name: "出售", scope: "market_type", sortOrder: 0 },
    { key: "buy", name: "求购", scope: "market_type", sortOrder: 1 },
    { key: "exchange", name: "置换", scope: "market_type", sortOrder: 2 },
    { key: "furniture", name: "家具", scope: "market_category", sortOrder: 0 },
    { key: "electronics", name: "数码电器", scope: "market_category", sortOrder: 1 },
    { key: "clothing", name: "服饰箱包", scope: "market_category", sortOrder: 2 },
    { key: "beauty", name: "美妆个护", scope: "market_category", sortOrder: 3 },
    { key: "kids", name: "母婴儿童", scope: "market_category", sortOrder: 4 },
    { key: "books", name: "图书文具", scope: "market_category", sortOrder: 5 },
    { key: "sports", name: "运动户外", scope: "market_category", sortOrder: 6 },
    { key: "home", name: "家居日用", scope: "market_category", sortOrder: 7 },
    { key: "kitchen", name: "厨具餐具", scope: "market_category", sortOrder: 8 },
    { key: "car", name: "汽车用品", scope: "market_category", sortOrder: 9 },
    { key: "pet", name: "宠物用品", scope: "market_category", sortOrder: 10 },
    { key: "plant", name: "绿植花卉", scope: "market_category", sortOrder: 11 },
    { key: "instrument", name: "乐器", scope: "market_category", sortOrder: 12 },
    { key: "toy", name: "玩具收藏", scope: "market_category", sortOrder: 13 },
    { key: "gift", name: "礼品赠送", scope: "market_category", sortOrder: 14 },
    { key: "other", name: "其他", scope: "market_category", sortOrder: 15 },
  ];

  let catCount = 0;
  for (const cat of defaultCategories) {
    await prisma.category.upsert({
      where: { key_scope: { key: cat.key, scope: cat.scope } },
      update: { name: cat.name, sortOrder: cat.sortOrder },
      create: cat,
    });
    catCount++;
  }
  console.log(`✅ 默认分类数据已导入: ${catCount} 条`);

  // 3. 创建邀请码
  const existingCode = await prisma.inviteCode.findFirst({
    where: { generatedBy: admin.id, type: "user" },
    orderBy: { createdAt: "desc" },
  });

  if (!existingCode) {
    const invite = await prisma.inviteCode.create({
      data: {
        code: generateInviteCode(),
        type: "user",
        generatedBy: admin.id,
        expiresAt: new Date(Date.now() + 365 * 24 * 60 * 60 * 1000),
      },
    });
    console.log(`✅ 邀请码: ${invite.code}`);
    console.log(`   📎 注册链接: /register?code=${invite.code}`);
  } else {
    console.log(`📌 已有邀请码: ${existingCode.code}`);
  }
}

main()
  .catch(console.error)
  .finally(() => prisma.$disconnect());
