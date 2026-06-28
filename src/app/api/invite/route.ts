import { NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { generateInviteCode } from "@/lib/utils";

export async function POST() {
  const session = await auth();
  if (!session?.user) {
    return NextResponse.json({ message: "请先登录" }, { status: 401 });
  }

  const userId = (session.user as any).id;

  // 使旧邀请码失效
  await prisma.inviteCode.deleteMany({
    where: {
      generatedBy: userId,
      type: "user",
    },
  });

  // 生成新邀请码
  const code = generateInviteCode();
  const expiresAt = new Date(Date.now() + 24 * 60 * 60 * 1000); // 24小时

  const inviteCode = await prisma.inviteCode.create({
    data: {
      code,
      type: "user",
      generatedBy: userId,
      expiresAt,
    },
  });

  return NextResponse.json({
    code: inviteCode.code,
    expiresAt: inviteCode.expiresAt.toISOString(),
    link: `${process.env.NEXT_PUBLIC_APP_URL}/register?code=${inviteCode.code}`,
  });
}

export async function GET() {
  const session = await auth();
  if (!session?.user) {
    return NextResponse.json({ message: "请先登录" }, { status: 401 });
  }

  const userId = (session.user as any).id;

  const inviteCode = await prisma.inviteCode.findFirst({
    where: { generatedBy: userId, type: "user" },
    orderBy: { createdAt: "desc" },
  });

  // 获取通过此邀请码注册的用户
  const invitedUsers = await prisma.user.findMany({
    where: { invitedBy: userId },
    select: { id: true, name: true, createdAt: true, status: true },
    orderBy: { createdAt: "desc" },
  });

  if (!inviteCode) {
    return NextResponse.json({ inviteCode: null, invitedUsers });
  }

  const isExpired = new Date() > new Date(inviteCode.expiresAt);

  return NextResponse.json({
    inviteCode: {
      code: inviteCode.code,
      expiresAt: inviteCode.expiresAt.toISOString(),
      isExpired,
      link: `${process.env.NEXT_PUBLIC_APP_URL}/register?code=${inviteCode.code}`,
    },
    invitedUsers,
  });
}
