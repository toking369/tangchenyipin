import { NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

// 获取某个帖子的所有评论（含回复）
export async function GET(
  _request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const session = await auth();
  if (!session?.user) return NextResponse.json({ message: "未登录" }, { status: 401 });

  try {
    const { id } = await params;
    const comments = await prisma.forumComment.findMany({
      where: { postId: id, parentId: null },
      orderBy: { createdAt: "asc" },
      include: {
        author: { select: { id: true, name: true, avatar: true } },
        replies: {
          orderBy: { createdAt: "asc" },
          include: {
            author: { select: { id: true, name: true, avatar: true } },
            replies: {
              orderBy: { createdAt: "asc" },
              include: {
                author: { select: { id: true, name: true, avatar: true } },
                replies: {
                  orderBy: { createdAt: "asc" },
                  include: {
                    author: { select: { id: true, name: true, avatar: true } },
                  },
                },
              },
            },
          },
        },
      },
    });
    return NextResponse.json({ comments });
  } catch {
    return NextResponse.json({ message: "加载评论失败" }, { status: 500 });
  }
}

// 对帖子发表评论或回复
export async function POST(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const session = await auth();
  if (!session?.user) return NextResponse.json({ message: "未登录" }, { status: 401 });

  try {
    const { id } = await params;
    const { content, parentId } = await request.json();
    if (!content?.trim()) {
      return NextResponse.json({ message: "评论内容不能为空" }, { status: 400 });
    }

    const userId = (session.user as any).id;

    // 确保帖子存在
    const post = await prisma.forumPost.findUnique({ where: { id } });
    if (!post) return NextResponse.json({ message: "帖子不存在" }, { status: 404 });

    // 如果有 parentId，验证父评论存在且属于同一帖子，且不能回复自己
    if (parentId) {
      const parent = await prisma.forumComment.findUnique({ where: { id: parentId } });
      if (!parent || parent.postId !== id) {
        return NextResponse.json({ message: "回复的评论不存在" }, { status: 400 });
      }
      if (parent.userId === userId) {
        return NextResponse.json({ message: "不能回复自己的评论" }, { status: 400 });
      }
    }

    const comment = await prisma.forumComment.create({
      data: {
        content: content.trim(),
        postId: id,
        userId,
        parentId: parentId || null,
      },
      include: {
        author: { select: { id: true, name: true, avatar: true } },
        replies: {
          orderBy: { createdAt: "asc" },
          include: {
            author: { select: { id: true, name: true, avatar: true } },
            replies: {
              orderBy: { createdAt: "asc" },
              include: {
                author: { select: { id: true, name: true, avatar: true } },
              },
            },
          },
        },
      },
    });

    return NextResponse.json({ comment });
  } catch {
    return NextResponse.json({ message: "评论失败" }, { status: 500 });
  }
}
