import { NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

// 获取所有帖子
export async function GET(request: Request) {
  const session = await auth();
  if (!session?.user) return NextResponse.json({ message: "未登录" }, { status: 401 });

  try {
    const { searchParams } = new URL(request.url);
    const category = searchParams.get("category");

    const posts = await prisma.forumPost.findMany({
      where: category ? { category } : undefined,
      orderBy: { createdAt: "desc" },
      include: {
        author: { select: { id: true, name: true, avatar: true } },
        _count: { select: { comments: true } },
      },
    });
    return NextResponse.json({ posts });
  } catch {
    return NextResponse.json({ message: "获取帖子失败" }, { status: 500 });
  }
}

// 发布新帖子
export async function POST(request: Request) {
  const session = await auth();
  if (!session?.user) {
    console.error("发布帖子: 未登录");
    return NextResponse.json({ message: "未登录" }, { status: 401 });
  }

  const userId = (session.user as any).id;
  if (!userId) {
    console.error("发布帖子: session 缺少 id", session);
    return NextResponse.json({ message: "用户信息无效" }, { status: 400 });
  }

  try {
    const body = await request.json();
    const { title, content, images, type, category } = body;

    if (!title?.trim() || !content?.trim()) {
      return NextResponse.json({ message: "标题和内容不能为空" }, { status: 400 });
    }

    // 验证 images 是数组
    const safeImages = Array.isArray(images) ? images.filter((url: unknown) => typeof url === "string") : [];

    // 从数据库获取有效分类
    const [validTypes, validCategories] = await Promise.all([
      prisma.category.findMany({ where: { scope: "forum_type" }, select: { key: true } }),
      prisma.category.findMany({ where: { scope: "forum_category" }, select: { key: true } }),
    ]);
    const validTypeKeys = validTypes.map((c) => c.key);
    const validCategoryKeys = validCategories.map((c) => c.key);

    const post = await prisma.forumPost.create({
      data: {
        title: title.trim(),
        content: content.trim(),
        type: validTypeKeys.includes(type) ? type : (validTypeKeys[0] || "discussion"),
        category: validCategoryKeys.includes(category) ? category : (validCategoryKeys[0] || "daily"),
        images: safeImages.length > 0 ? JSON.stringify(safeImages) : null,
        userId,
      },
      include: {
        author: { select: { id: true, name: true, avatar: true } },
        _count: { select: { comments: true } },
      },
    });

    console.log(`帖子发布成功: ${post.id} by ${userId}`);
    return NextResponse.json({ post });
  } catch (e: any) {
    const msg = e?.message || String(e);
    console.error("发布帖子失败:", msg);
    console.error("错误详情:", JSON.stringify(e, Object.getOwnPropertyNames(e), 2));
    return NextResponse.json({
      message: process.env.NODE_ENV === "development" ? `发布失败: ${msg}` : "发布失败",
      detail: process.env.NODE_ENV === "development" ? String(e) : undefined,
    }, { status: 500 });
  }
}
