import { NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

export async function GET() {
  const session = await auth();
  if (!session?.user) return NextResponse.json({ message: "未登录" }, { status: 401 });

  const userId = (session.user as any).id;

  const votes = await prisma.vote.findMany({
    orderBy: { createdAt: "desc" },
    select: {
      id: true,
      title: true,
      description: true,
      options: true,
      type: true,
      permissions: true,
      endAt: true,
      createdBy: true,
      createdAt: true,
      updatedAt: true,
      _count: { select: { records: true } },
      records: { select: { option: true } },
    },
  });

  // 获取用户已投票的记录
  const userVoteRecords = await prisma.voteRecord.findMany({
    where: { userId },
    select: { voteId: true, option: true },
  });

  const userVoteMap: Record<string, number[]> = {};
  userVoteRecords.forEach((r) => {
    if (!userVoteMap[r.voteId]) userVoteMap[r.voteId] = [];
    userVoteMap[r.voteId].push(r.option);
  });

  const votesWithStatus = votes.map((v) => ({
    ...v,
    userVote: userVoteMap[v.id] ?? null,
    options: v.options,
    _count: v._count,
    optionCounts: countOptionVotes(v.records),
    records: undefined, // remove raw records from response
  }));

  return NextResponse.json({ votes: votesWithStatus });
}

function countOptionVotes(records: { option: number }[]): Record<number, number> {
  const counts: Record<number, number> = {};
  records.forEach((r) => {
    counts[r.option] = (counts[r.option] || 0) + 1;
  });
  return counts;
}

export async function POST(request: Request) {
  const session = await auth();
  if (!session?.user) return NextResponse.json({ message: "未登录" }, { status: 401 });

  const userId = (session.user as any).id;
  const userRole = (session.user as any).role;
  const body = await request.json();

  // 创建新投票（管理员/业委会）
  if (body.title) {
    if (userRole !== "admin" && userRole !== "committee") {
      return NextResponse.json({ message: "无权创建投票" }, { status: 403 });
    }
    const { title, description, options, type, permissions, endAt } = body;
    if (!title || !options || !endAt) {
      return NextResponse.json({ message: "信息不完整" }, { status: 400 });
    }

    const vote = await prisma.vote.create({
      data: {
        title,
        description: description || "",
        options: typeof options === "string" ? options : JSON.stringify(options),
        type: type || "single",
        permissions: permissions || "all",
        endAt: new Date(endAt),
        createdBy: userId,
      },
      include: { _count: { select: { records: true } } },
    });

    return NextResponse.json({ vote });
  }

  // 提交投票
  const { voteId, option, options } = body;
  const selectedOptions: number[] = options && Array.isArray(options) ? options : option !== undefined ? [option] : [];

  if (voteId === undefined || selectedOptions.length === 0) {
    return NextResponse.json({ message: "参数不完整" }, { status: 400 });
  }

  const vote = await prisma.vote.findUnique({ where: { id: voteId } });
  if (!vote) return NextResponse.json({ message: "投票不存在" }, { status: 404 });
  if (new Date() > new Date(vote.endAt)) {
    return NextResponse.json({ message: "投票已结束" }, { status: 400 });
  }

  // 检查是否已投过票
  const existingRecords = await prisma.voteRecord.findMany({
    where: { voteId, userId },
  });
  if (existingRecords.length > 0) {
    return NextResponse.json({ message: "您已投过票" }, { status: 400 });
  }

  // 单选只允许选一个，多选允许选多个
  const toSubmit = vote.type === "single" ? [selectedOptions[0]] : selectedOptions;

  await prisma.voteRecord.createMany({
    data: toSubmit.map((opt) => ({ voteId, userId, option: opt })),
  });

  return NextResponse.json({ message: "success" });
}
