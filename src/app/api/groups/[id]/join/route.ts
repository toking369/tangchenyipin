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

  const group = await prisma.group.findUnique({
    where: { id },
    include: { members: { where: { userId } } },
  });
  if (!group) return NextResponse.json({ message: "群组不存在" }, { status: 404 });
  if (group.members.length > 0) {
    return NextResponse.json({ message: "您已在群组中" }, { status: 400 });
  }

  await prisma.groupMember.create({
    data: { groupId: id, userId, role: "member" },
  });

  return NextResponse.json({ message: "加入成功" });
}
