import { NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

export async function POST(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const session = await auth();
  if (!session?.user) return NextResponse.json({ message: "未登录" }, { status: 401 });

  const { id } = await params;
  const userId = (session.user as any).id;

  const member = await prisma.groupMember.findUnique({
    where: { groupId_userId: { groupId: id, userId } },
  });
  if (!member) return NextResponse.json({ message: "您不在群组中" }, { status: 400 });
  if (member.role === "owner") {
    return NextResponse.json({ message: "群主无法退出，请先转让群主或删除群组" }, { status: 400 });
  }

  await prisma.groupMember.delete({
    where: { groupId_userId: { groupId: id, userId } },
  });

  return NextResponse.json({ message: "已退出群组" });
}
