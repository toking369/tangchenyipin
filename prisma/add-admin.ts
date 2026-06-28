import "dotenv/config";
import { PrismaBetterSqlite3 } from "@prisma/adapter-better-sqlite3";
import { PrismaClient } from "@prisma/client";
import bcrypt from "bcryptjs";

const adapter = new PrismaBetterSqlite3({
  url: process.env.DATABASE_URL!,
});
const prisma = new PrismaClient({ adapter });

async function main() {
  const password = await bcrypt.hash("admin123", 12);

  const user = await prisma.user.upsert({
    where: { phone: "admin" },
    update: {
      role: "admin",
      status: "active",
      password,
    },
    create: {
      name: "管理员",
      phone: "admin",
      password,
      roomArea: "",
      roomBuilding: 0,
      roomUnit: "",
      roomNumber: "",
      role: "admin",
      status: "active",
    },
  });

  console.log(`✅ 管理员账号创建成功！`);
  console.log(`   登录账号: admin`);
  console.log(`   登录密码: admin123`);
  console.log(`   角色: ${user.role}`);
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
