import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

// 公开 API：供前端获取分类列表（无需登录）
export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const scope = searchParams.get("scope");

  const where = scope ? { scope } : {};
  const categories = await prisma.category.findMany({
    where,
    orderBy: [{ scope: "asc" }, { sortOrder: "asc" }, { createdAt: "asc" }],
    select: { id: true, name: true, key: true, scope: true, sortOrder: true },
  });

  return NextResponse.json({ categories });
}
