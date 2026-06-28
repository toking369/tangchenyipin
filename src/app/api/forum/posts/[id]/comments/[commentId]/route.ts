import { NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

// 删除单条评论
export async function DELETE(
  _request: Request,
  { params }: { params: Promise<{ id: string; commentId: string }> }
) {
  const session = await auth();
  if (!session?.user) return NextResponse.json({ message: "未登录" }, { status: 401 });

  const userId = (session.user as any).id;
  const role = (session.user as any).role;
  const { id: postId, commentId } = await params;

  try {
    const comment = await prisma.forumComment.findUnique({
      where: { id: commentId },
      select: { id: true, userId: true, postId: true },
    });

    if (!comment) return NextResponse.json({ message: "评论不存在" }, { status: 404 });
    if (comment.postId !== postId) return NextResponse.json({ message: "评论不属于该帖子" }, { status: 400 });

    // 仅作者本人或管理员可删除
    if (comment.userId !== userId && role !== "admin" && role !== "committee") {
      return NextResponse.json({ message: "无权删除" }, { status: 403 });
    }

    // 级联删除：子回复会通过 onDelete: Cascade 自动删除
    await prisma.forumComment.delete({ where: { id: commentId } });

    return NextResponse.json({ success: true });
  } catch {
    return NextResponse.json({ message: "删除失败" }, { status: 500 });
  }
}
