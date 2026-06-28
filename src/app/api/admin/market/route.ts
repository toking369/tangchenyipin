import { NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { Prisma } from "@prisma/client";

// 管理员获取所有二手交易列表（支持筛选）
export async function GET(request: Request) {
  const session = await auth();
  if (!session?.user) return NextResponse.json({ message: "未登录" }, { status: 401 });

  const role = (session.user as any).role;
  if (role !== "admin" && role !== "committee") {
    return NextResponse.json({ message: "无权访问" }, { status: 403 });
  }

  const { searchParams } = new URL(request.url);
  const search = searchParams.get("search") || "";
  const type = searchParams.get("type") || "";
  const category = searchParams.get("category") || "";
  const status = searchParams.get("status") || "";

  const where: Prisma.MarketItemWhereInput = {};
  const conditions: Prisma.MarketItemWhereInput[] = [];

  if (search) {
    conditions.push({
      OR: [
        { title: { contains: search } },
        { user: { name: { contains: search } } },
        { user: { roomNumber: { contains: search } } },
      ],
    });
  }
  if (type) conditions.push({ type });
  if (category) conditions.push({ category });
  if (status) conditions.push({ status });

  if (conditions.length > 0) where.AND = conditions;

  const items = await prisma.marketItem.findMany({
    where,
    orderBy: { createdAt: "desc" },
    include: {
      user: { select: { id: true, name: true, roomNumber: true, avatar: true } },
    },
  });

  return NextResponse.json({ items });
}
