import { NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

export async function GET(
  _request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const session = await auth();
  if (!session?.user) return NextResponse.json({ message: "未登录" }, { status: 401 });

  const { id } = await params;
  const userId = (session.user as any).id;

  const activity = await prisma.activity.findUnique({
    where: { id },
    include: {
      creator: { select: { id: true, name: true, avatar: true, roomNumber: true } },
      signups: {
        orderBy: { createdAt: "asc" },
        include: {
          user: { select: { id: true, name: true, avatar: true, roomNumber: true } },
        },
      },
      _count: { select: { signups: true } },
    },
  });

  if (!activity) return NextResponse.json({ message: "活动不存在" }, { status: 404 });

  // 当前用户是否已报名
  const signedUp = activity.signups.some((s) => s.userId === userId);

  return NextResponse.json({
    activity: { ...activity, signedUp },
  });
}

export async function DELETE(
  _request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const session = await auth();
  if (!session?.user) return NextResponse.json({ message: "未登录" }, { status: 401 });

  const { id } = await params;
  const userId = (session.user as any).id;
  const userRole = (session.user as any).role;

  const activity = await prisma.activity.findUnique({
    where: { id },
    include: { _count: { select: { signups: true } } },
  });
  if (!activity) return NextResponse.json({ message: "活动不存在" }, { status: 404 });

  if (activity.createdBy !== userId && userRole !== "admin") {
    return NextResponse.json({ message: "无权操作" }, { status: 403 });
  }

  await prisma.activity.delete({ where: { id } });
  return NextResponse.json({ message: "活动已删除" });
}

export async function PATCH(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const session = await auth();
  if (!session?.user) return NextResponse.json({ message: "未登录" }, { status: 401 });

  const { id } = await params;
  const userId = (session.user as any).id;
  const userRole = (session.user as any).role;

  const activity = await prisma.activity.findUnique({
    where: { id },
    include: { _count: { select: { signups: true } } },
  });
  if (!activity) return NextResponse.json({ message: "活动不存在" }, { status: 404 });

  if (activity.createdBy !== userId && userRole !== "admin") {
    return NextResponse.json({ message: "无权操作" }, { status: 403 });
  }

  const body = await request.json();
  const updateData: any = {};
  if (body.title !== undefined) updateData.title = String(body.title).trim();
  if (body.description !== undefined) updateData.description = String(body.description).trim();
  if (body.startAt !== undefined) updateData.startAt = new Date(body.startAt);
  if (body.endAt !== undefined) updateData.endAt = body.endAt ? new Date(body.endAt) : null;
  if (body.location !== undefined) updateData.location = body.location?.trim() || null;
  if (body.coverImage !== undefined) updateData.coverImage = body.coverImage || null;
  if (body.maxAttendees !== undefined)
    updateData.maxAttendees = body.maxAttendees ? Number(body.maxAttendees) : null;
  if (body.fee !== undefined) updateData.fee = body.fee != null && body.fee !== "" ? Number(body.fee) : null;
  if (body.contact !== undefined) updateData.contact = body.contact?.trim() || null;
  if (body.status !== undefined) updateData.status = body.status;

  if (Object.keys(updateData).length === 0) {
    return NextResponse.json({ message: "没有可更新的字段" }, { status: 400 });
  }

  const updated = await prisma.activity.update({
    where: { id },
    data: updateData,
    include: {
      creator: { select: { id: true, name: true, avatar: true, roomNumber: true } },
      _count: { select: { signups: true } },
    },
  });

  return NextResponse.json({ activity: updated });
}
