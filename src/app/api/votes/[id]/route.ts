import { NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

export async function GET(
  _request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const session = await auth();
  if (!session?.user) return NextResponse.json({ message: "未登录" }, { status: 401 });

  const userId = (session.user as any).id;

  try {
    const { id } = await params;

    const vote = await prisma.vote.findUnique({
      where: { id },
      include: {
        _count: { select: { records: true } },
        records: { select: { option: true } },
      },
    });

    if (!vote) return NextResponse.json({ message: "投票不存在" }, { status: 404 });

    // 查询当前用户是否已投票
    const userVoteRecords = await prisma.voteRecord.findMany({
      where: { voteId: id, userId },
      select: { option: true },
    });

    const userVoteOptions = userVoteRecords.map((r) => r.option);

    const optionCounts: Record<number, number> = {};
    vote.records.forEach((r) => {
      optionCounts[r.option] = (optionCounts[r.option] || 0) + 1;
    });

    return NextResponse.json({
      vote: {
        ...vote,
        options: vote.options,
        records: undefined,
        userVote: vote.type === "single" ? (userVoteOptions[0] ?? null) : userVoteOptions,
        optionCounts,
        createdBy: vote.createdBy,
      },
    });
  } catch {
    return NextResponse.json({ message: "加载失败" }, { status: 500 });
  }
}

export async function PUT(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const session = await auth();
  if (!session?.user) return NextResponse.json({ message: "未登录" }, { status: 401 });

  const userId = (session.user as any).id;
  const userRole = (session.user as any).role;

  try {
    const { id } = await params;
    const body = await request.json();

    const vote = await prisma.vote.findUnique({ where: { id } });
    if (!vote) return NextResponse.json({ message: "投票不存在" }, { status: 404 });

    // 只有创建者或管理员可以编辑
    if (vote.createdBy !== userId && userRole !== "admin") {
      return NextResponse.json({ message: "无权修改此投票" }, { status: 403 });
    }

    // 已有投票记录则不允许修改
    const recordCount = await prisma.voteRecord.count({ where: { voteId: id } });
    if (recordCount > 0) {
      return NextResponse.json({ message: "已有居民参与投票，无法修改" }, { status: 400 });
    }

    const { title, description, options, type, permissions, endAt } = body;
    if (!title || !options || !endAt) {
      return NextResponse.json({ message: "信息不完整" }, { status: 400 });
    }

    const updated = await prisma.vote.update({
      where: { id },
      data: {
        title,
        description: description || "",
        options: typeof options === "string" ? options : JSON.stringify(options),
        type: type || "single",
        permissions: permissions || "all",
        endAt: new Date(endAt),
      },
    });

    return NextResponse.json({ vote: updated });
  } catch {
    return NextResponse.json({ message: "修改失败" }, { status: 500 });
  }
}

export async function DELETE(
  _request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const session = await auth();
  if (!session?.user) return NextResponse.json({ message: "未登录" }, { status: 401 });

  const userId = (session.user as any).id;
  const userRole = (session.user as any).role;

  try {
    const { id } = await params;

    const vote = await prisma.vote.findUnique({ where: { id } });
    if (!vote) return NextResponse.json({ message: "投票不存在" }, { status: 404 });

    // 只有创建者或管理员可以删除
    if (vote.createdBy !== userId && userRole !== "admin") {
      return NextResponse.json({ message: "无权删除此投票" }, { status: 403 });
    }

    await prisma.vote.delete({ where: { id } });

    return NextResponse.json({ message: "删除成功" });
  } catch {
    return NextResponse.json({ message: "删除失败" }, { status: 500 });
  }
}
