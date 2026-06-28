import { NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { Prisma } from "@prisma/client";

// 管理员获取所有帖子列表（支持筛选）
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

  const where: Prisma.ForumPostWhereInput = {};
  const conditions: Prisma.ForumPostWhereInput[] = [];

  if (search) {
    conditions.push({
      OR: [
        { title: { contains: search } },
        { author: { name: { contains: search } } },
        { author: { roomNumber: { contains: search } } },
      ],
    });
  }
  if (type) conditions.push({ type });
  if (category) conditions.push({ category });

  if (conditions.length > 0) where.AND = conditions;

  const posts = await prisma.forumPost.findMany({
    where,
    orderBy: { createdAt: "desc" },
    include: {
      author: { select: { id: true, name: true, roomNumber: true, avatar: true } },
      _count: { select: { comments: true } },
    },
  });

  return NextResponse.json({ posts });
}
