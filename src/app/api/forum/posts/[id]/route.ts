import { NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

// 获取单个帖子
export async function GET(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const session = await auth();
  if (!session?.user) return NextResponse.json({ message: "未登录" }, { status: 401 });

  const { id } = await params;
  try {
    const post = await prisma.forumPost.findUnique({
      where: { id },
      include: {
        author: { select: { id: true, name: true, avatar: true } },
        _count: { select: { comments: true } },
      },
    });
    if (!post) return NextResponse.json({ message: "帖子不存在" }, { status: 404 });
    return NextResponse.json({ post });
  } catch {
    return NextResponse.json({ message: "获取帖子失败" }, { status: 500 });
  }
}

// 编辑帖子
export async function PUT(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const session = await auth();
  if (!session?.user) return NextResponse.json({ message: "未登录" }, { status: 401 });

  const userId = (session.user as any).id;
  const role = (session.user as any).role;
  const { id } = await params;

  try {
    const existing = await prisma.forumPost.findUnique({ where: { id } });
    if (!existing) return NextResponse.json({ message: "帖子不存在" }, { status: 404 });
    // 仅作者本人或管理员可编辑
    if (existing.userId !== userId && role !== "admin" && role !== "committee") {
      return NextResponse.json({ message: "无权编辑" }, { status: 403 });
    }

    const body = await request.json();
    const { title, content, type, category, images } = body;

    if (!title?.trim() || !content?.trim()) {
      return NextResponse.json({ message: "标题和内容不能为空" }, { status: 400 });
    }

    // 从数据库获取有效分类
    const [validTypes, validCategories] = await Promise.all([
      prisma.category.findMany({ where: { scope: "forum_type" }, select: { key: true } }),
      prisma.category.findMany({ where: { scope: "forum_category" }, select: { key: true } }),
    ]);
    const validTypeKeys = validTypes.map((c) => c.key);
    const validCategoryKeys = validCategories.map((c) => c.key);

    const post = await prisma.forumPost.update({
      where: { id },
      data: {
        title: title.trim(),
        content: content.trim(),
        type: validTypeKeys.includes(type) ? type : existing.type,
        category: validCategoryKeys.includes(category) ? category : existing.category,
        images: images !== undefined ? images : existing.images,
      },
      include: {
        author: { select: { id: true, name: true, avatar: true } },
        _count: { select: { comments: true } },
      },
    });
    return NextResponse.json({ post });
  } catch {
    return NextResponse.json({ message: "编辑帖子失败" }, { status: 500 });
  }
}

// 删除帖子
export async function DELETE(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const session = await auth();
  if (!session?.user) return NextResponse.json({ message: "未登录" }, { status: 401 });

  const userId = (session.user as any).id;
  const role = (session.user as any).role;
  const { id } = await params;

  try {
    const existing = await prisma.forumPost.findUnique({ where: { id } });
    if (!existing) return NextResponse.json({ message: "帖子不存在" }, { status: 404 });
    // 仅作者本人或管理员可删除
    if (existing.userId !== userId && role !== "admin" && role !== "committee") {
      return NextResponse.json({ message: "无权删除" }, { status: 403 });
    }

    await prisma.forumComment.deleteMany({ where: { postId: id } });
    await prisma.forumPost.delete({ where: { id } });
    return NextResponse.json({ success: true });
  } catch {
    return NextResponse.json({ message: "删除失败" }, { status: 500 });
  }
}
