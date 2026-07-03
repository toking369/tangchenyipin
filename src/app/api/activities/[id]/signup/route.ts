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

  const activity = await prisma.activity.findUnique({
    where: { id },
    include: { _count: { select: { signups: true } } },
  });
  if (!activity) return NextResponse.json({ message: "活动不存在" }, { status: 404 });

  if (activity.status !== "open") {
    return NextResponse.json({ message: "活动已关闭，无法报名" }, { status: 400 });
  }

  // 已存在报名则幂等返回
  const existing = await prisma.activitySignup.findUnique({
    where: { activityId_userId: { activityId: id, userId } },
  });
  if (existing) {
    return NextResponse.json({ message: "已报名" });
  }

  // 满员校验
  if (activity.maxAttendees && activity._count.signups >= activity.maxAttendees) {
    return NextResponse.json({ message: "活动名额已满" }, { status: 400 });
  }

  const body = await request.json().catch(() => ({}));
  const note = typeof body?.note === "string" ? body.note.trim().slice(0, 100) : null;

  await prisma.activitySignup.create({
    data: { activityId: id, userId, note },
  });

  return NextResponse.json({ message: "报名成功" });
}

export async function DELETE(
  _request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const session = await auth();
  if (!session?.user) return NextResponse.json({ message: "未登录" }, { status: 401 });

  const { id } = await params;
  const userId = (session.user as any).id;

  const existing = await prisma.activitySignup.findUnique({
    where: { activityId_userId: { activityId: id, userId } },
  });
  if (!existing) {
    return NextResponse.json({ message: "未报名" }, { status: 400 });
  }

  await prisma.activitySignup.delete({
    where: { activityId_userId: { activityId: id, userId } },
  });

  return NextResponse.json({ message: "已取消报名" });
}
