import { NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

export async function GET(request: Request) {
  const session = await auth();
  if (!session?.user) return NextResponse.json({ message: "未登录" }, { status: 401 });

  const { searchParams } = new URL(request.url);
  const status = searchParams.get("status");
  const mine = searchParams.get("mine");

  const userId = (session.user as any).id;
  const where: any = {};
  if (status) where.status = status;
  if (mine === "true") where.createdBy = userId;

  const activities = await prisma.activity.findMany({
    where,
    orderBy: { startAt: "asc" },
    include: {
      creator: { select: { id: true, name: true, avatar: true, roomNumber: true } },
      _count: { select: { signups: true } },
    },
  });

  return NextResponse.json({ activities });
}

export async function POST(request: Request) {
  try {
    const session = await auth();
    if (!session?.user) return NextResponse.json({ message: "未登录" }, { status: 401 });

    const userId = (session.user as any).id;
    if (!userId) return NextResponse.json({ message: "未登录" }, { status: 401 });

    const body = await request.json();
    const {
      title,
      description,
      startAt,
      endAt,
      location,
      coverImage,
      maxAttendees,
      fee,
      contact,
    } = body;

    if (!title?.trim()) return NextResponse.json({ message: "请输入活动标题" }, { status: 400 });
    if (!description?.trim()) return NextResponse.json({ message: "请输入活动详情" }, { status: 400 });
    if (!startAt) return NextResponse.json({ message: "请选择活动开始时间" }, { status: 400 });

    const activity = await prisma.activity.create({
      data: {
        title: title.trim(),
        description: description.trim(),
        startAt: new Date(startAt),
        endAt: endAt ? new Date(endAt) : null,
        location: location?.trim() || null,
        coverImage: coverImage || null,
        maxAttendees: maxAttendees ? Number(maxAttendees) : null,
        fee: fee != null && fee !== "" ? Number(fee) : null,
        contact: contact?.trim() || null,
        createdBy: userId,
      },
      include: {
        creator: { select: { id: true, name: true, avatar: true, roomNumber: true } },
        _count: { select: { signups: true } },
      },
    });

    return NextResponse.json({ activity });
  } catch (err: any) {
    console.error("[POST /api/activities] error:", err);
    // 避免响应体为空导致前端 SyntaxError: Unexpected end of JSON input
    return NextResponse.json(
      { message: "服务器错误,请稍后再试" },
      { status: 500 }
    );
  }
}
