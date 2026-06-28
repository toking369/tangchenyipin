import { NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

export async function GET() {
  const session = await auth();
  if (!session?.user) return NextResponse.json({ message: "未登录" }, { status: 401 });

  const groups = await prisma.group.findMany({
    include: { 
      _count: { select: { members: true } },
      members: true,
    },
    orderBy: { createdAt: "asc" },
  });

  const result = groups.map(({ members, _count, ...rest }) => ({
    ...rest,
    memberCount: _count.members,
  }));

  return NextResponse.json({ groups: result });
}

export async function POST(request: Request) {
  const session = await auth();
  if (!session?.user) return NextResponse.json({ message: "未登录" }, { status: 401 });

  const userId = (session.user as any).id;
  const body = await request.json();
  const { name, description, type, isPublic } = body;

  if (!name) return NextResponse.json({ message: "请输入群组名称" }, { status: 400 });

  const group = await prisma.group.create({
    data: {
      name,
      description,
      type: type || "custom",
      isPublic: isPublic ?? true,
      createdBy: userId,
      members: {
        create: { userId, role: "owner" },
      },
    },
  });

  return NextResponse.json({ group });
}
