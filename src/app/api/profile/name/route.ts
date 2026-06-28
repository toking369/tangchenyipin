import { NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

const COOLDOWN_DAYS = 30;

export async function PUT(request: Request) {
  const session = await auth();
  if (!session?.user) return NextResponse.json({ message: "未登录" }, { status: 401 });

  const userId = (session.user as any).id;
  const body = await request.json();
  const { newName } = body;

  if (!newName || typeof newName !== "string") {
    return NextResponse.json({ message: "请输入新昵称" }, { status: 400 });
  }

  const trimmed = newName.trim();
  if (trimmed.length < 2 || trimmed.length > 12) {
    return NextResponse.json({ message: "昵称长度需为 2-12 字" }, { status: 400 });
  }

  // 查当前用户
  const currentUser = await prisma.user.findUnique({ where: { id: userId } });
  if (!currentUser) return NextResponse.json({ message: "用户不存在" }, { status: 404 });

  // 月限校验
  if (currentUser.nameUpdatedAt) {
    const lastChange = new Date(currentUser.nameUpdatedAt).getTime();
    const daysLeft = COOLDOWN_DAYS - Math.floor((Date.now() - lastChange) / (24 * 60 * 60 * 1000));
    if (daysLeft > 0) {
      return NextResponse.json(
        { message: `每月只能修改一次昵称，距下次可改还有 ${daysLeft} 天` },
        { status: 400 }
      );
    }
  }

  // 唯一性校验（排除自己）
  const existing = await prisma.user.findUnique({ where: { name: trimmed } });
  if (existing && existing.id !== userId) {
    return NextResponse.json({ message: "昵称已被占用" }, { status: 400 });
  }

  // 更新
  const updated = await prisma.user.update({
    where: { id: userId },
    data: { name: trimmed, nameUpdatedAt: new Date() },
    select: { id: true, name: true, nameUpdatedAt: true },
  });

  return NextResponse.json({ user: updated });
}
