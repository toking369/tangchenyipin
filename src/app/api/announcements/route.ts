import { NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const category = searchParams.get("category");
  const id = searchParams.get("id");

  // 获取单条详情
  if (id) {
    const announcement = await prisma.announcement.findUnique({
      where: { id },
      include: {
        creator: { select: { name: true, avatar: true } },
      },
    });
    if (!announcement) return NextResponse.json({ message: "公告不存在" }, { status: 404 });
    return NextResponse.json({ announcement });
  }

  const where: any = {};
  if (category) where.category = category;

  const announcements = await prisma.announcement.findMany({
    where,
    orderBy: [{ isPinned: "desc" }, { createdAt: "desc" }],
    include: {
      creator: { select: { name: true } },
    },
  });

  return NextResponse.json({ announcements });
}

export async function POST(request: Request) {
  const session = await auth();
  if (!session?.user) return NextResponse.json({ message: "未登录" }, { status: 401 });

  const role = (session.user as any).role;
  if (role !== "admin" && role !== "committee") {
    return NextResponse.json({ message: "无权操作" }, { status: 403 });
  }

  const body = await request.json();
  const { title, content, category, isPinned } = body;
  if (!title || !content) {
    return NextResponse.json({ message: "标题和内容不能为空" }, { status: 400 });
  }

  const announcement = await prisma.announcement.create({
    data: {
      title,
      content,
      category: category || "news",
      isPinned: isPinned || false,
      createdBy: (session.user as any).id,
    },
    include: {
      creator: { select: { name: true } },
    },
  });

  return NextResponse.json({ announcement });
}
