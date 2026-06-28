import { NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

// 管理员删除任意帖子
export async function DELETE(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const session = await auth();
  if (!session?.user) return NextResponse.json({ message: "未登录" }, { status: 401 });

  const role = (session.user as any).role;
  if (role !== "admin" && role !== "committee") {
    return NextResponse.json({ message: "无权操作" }, { status: 403 });
  }

  const { id } = await params;

  try {
    const post = await prisma.forumPost.findUnique({ where: { id } });
    if (!post) return NextResponse.json({ message: "帖子不存在" }, { status: 404 });

    // 级联删除评论
    await prisma.forumComment.deleteMany({ where: { postId: id } });
    await prisma.forumPost.delete({ where: { id } });

    return NextResponse.json({ success: true });
  } catch {
    return NextResponse.json({ message: "删除失败" }, { status: 500 });
  }
}
