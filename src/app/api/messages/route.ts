import { NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

export async function GET(request: Request) {
  const session = await auth();
  if (!session?.user) return NextResponse.json({ message: "未登录" }, { status: 401 });

  const { searchParams } = new URL(request.url);
  const groupId = searchParams.get("groupId");

  if (!groupId) return NextResponse.json({ message: "缺少群组ID" }, { status: 400 });

  const messages = await prisma.message.findMany({
    where: { groupId },
    take: 50,
    orderBy: { createdAt: "desc" },
    include: {
      sender: {
        select: { id: true, name: true, avatar: true },
      },
    },
  });

  return NextResponse.json({ messages: messages.reverse() });
}

export async function POST(request: Request) {
  const session = await auth();
  if (!session?.user) return NextResponse.json({ message: "未登录" }, { status: 401 });

  const userId = (session.user as any).id;
  const body = await request.json();
  const { groupId, content, type } = body;

  if (!groupId || !content) {
    return NextResponse.json({ message: "参数不完整" }, { status: 400 });
  }

  const message = await prisma.message.create({
    data: {
      groupId,
      userId,
      content,
      type: type || "text",
    },
    include: {
      sender: {
        select: { id: true, name: true, avatar: true },
      },
    },
  });

  return NextResponse.json({ message });
}
