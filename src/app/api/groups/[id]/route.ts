import { NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

export async function GET(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const session = await auth();
  if (!session?.user) return NextResponse.json({ message: "未登录" }, { status: 401 });

  const { id } = await params;
  const userId = (session.user as any).id;

  const group = await prisma.group.findUnique({
    where: { id },
    include: {
      _count: { select: { members: true } },
      members: {
        include: {
          user: { select: { id: true, name: true, avatar: true } },
        },
      },
    },
  });

  if (!group) return NextResponse.json({ message: "群组不存在" }, { status: 404 });

  const { _count, members, ...rest } = group;
  const memberCount = _count.members;

  // 检查当前用户是否是成员
  const isMember = members.some((m) => m.userId === userId);
  const userRole = members.find((m) => m.userId === userId)?.role;

  return NextResponse.json({ group: { ...rest, members, memberCount, isMember, userRole } });
}

export async function DELETE(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const session = await auth();
  if (!session?.user) return NextResponse.json({ message: "未登录" }, { status: 401 });

  const { id } = await params;
  const userId = (session.user as any).id;
  const userRole = (session.user as any).role;

  const group = await prisma.group.findUnique({
    where: { id },
    include: { members: true },
  });
  if (!group) return NextResponse.json({ message: "群组不存在" }, { status: 404 });

  const member = group.members.find((m) => m.userId === userId);
  if (!member || (member.role !== "owner" && userRole !== "admin")) {
    return NextResponse.json({ message: "无权操作" }, { status: 403 });
  }

  await prisma.group.delete({ where: { id } });
  return NextResponse.json({ message: "群组已删除" });
}
