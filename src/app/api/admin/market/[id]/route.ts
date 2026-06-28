import { NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

// 管理员删除任意二手交易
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
    const item = await prisma.marketItem.findUnique({ where: { id } });
    if (!item) return NextResponse.json({ message: "不存在" }, { status: 404 });

    await prisma.marketItem.delete({ where: { id } });

    return NextResponse.json({ success: true });
  } catch {
    return NextResponse.json({ message: "删除失败" }, { status: 500 });
  }
}
