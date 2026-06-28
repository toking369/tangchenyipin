import { NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

// 获取所有分类（可按 scope 筛选）
export async function GET(request: Request) {
  const session = await auth();
  if (!session?.user) return NextResponse.json({ message: "未登录" }, { status: 401 });

  const role = (session.user as any).role;
  if (role !== "admin" && role !== "committee") {
    return NextResponse.json({ message: "无权访问" }, { status: 403 });
  }

  const { searchParams } = new URL(request.url);
  const scope = searchParams.get("scope");

  const where = scope ? { scope } : {};
  const categories = await prisma.category.findMany({
    where,
    orderBy: [{ scope: "asc" }, { sortOrder: "asc" }, { createdAt: "asc" }],
  });

  return NextResponse.json({ categories });
}

// 新增分类
export async function POST(request: Request) {
  const session = await auth();
  if (!session?.user) return NextResponse.json({ message: "未登录" }, { status: 401 });

  const role = (session.user as any).role;
  if (role !== "admin" && role !== "committee") {
    return NextResponse.json({ message: "无权访问" }, { status: 403 });
  }

  try {
    const body = await request.json();
    const { name, key, scope } = body;

    if (!name?.trim() || !key?.trim() || !scope?.trim()) {
      return NextResponse.json({ message: "名称、标识和范围不能为空" }, { status: 400 });
    }

    // 检查是否已存在同 key + scope 的分类
    const existing = await prisma.category.findUnique({
      where: { key_scope: { key: key.trim(), scope: scope.trim() } },
    });
    if (existing) {
      return NextResponse.json({ message: "该标识已存在" }, { status: 409 });
    }

    const category = await prisma.category.create({
      data: {
        name: name.trim(),
        key: key.trim().toLowerCase().replace(/\s+/g, "_"),
        scope: scope.trim(),
      },
    });

    return NextResponse.json({ category });
  } catch {
    return NextResponse.json({ message: "创建失败" }, { status: 500 });
  }
}

// 更新分类（修改名称、排序）
export async function PUT(request: Request) {
  const session = await auth();
  if (!session?.user) return NextResponse.json({ message: "未登录" }, { status: 401 });

  const role = (session.user as any).role;
  if (role !== "admin" && role !== "committee") {
    return NextResponse.json({ message: "无权访问" }, { status: 403 });
  }

  try {
    const body = await request.json();
    const { id, name, sortOrder } = body;

    if (!id) {
      return NextResponse.json({ message: "缺少分类ID" }, { status: 400 });
    }

    const existing = await prisma.category.findUnique({ where: { id } });
    if (!existing) {
      return NextResponse.json({ message: "分类不存在" }, { status: 404 });
    }

    const data: any = {};
    if (name !== undefined && name.trim()) data.name = name.trim();
    if (sortOrder !== undefined) data.sortOrder = sortOrder;

    const category = await prisma.category.update({
      where: { id },
      data,
    });

    return NextResponse.json({ category });
  } catch {
    return NextResponse.json({ message: "更新失败" }, { status: 500 });
  }
}

// 删除分类
export async function DELETE(request: Request) {
  const session = await auth();
  if (!session?.user) return NextResponse.json({ message: "未登录" }, { status: 401 });

  const role = (session.user as any).role;
  if (role !== "admin" && role !== "committee") {
    return NextResponse.json({ message: "无权访问" }, { status: 403 });
  }

  const { searchParams } = new URL(request.url);
  const id = searchParams.get("id");

  if (!id) {
    return NextResponse.json({ message: "缺少分类ID" }, { status: 400 });
  }

  try {
    const existing = await prisma.category.findUnique({ where: { id } });
    if (!existing) {
      return NextResponse.json({ message: "分类不存在" }, { status: 404 });
    }

    // 检查该分类是否仍有数据关联
    let usageCount = 0;
    if (existing.scope === "forum_type" || existing.scope === "forum_category") {
      if (existing.scope === "forum_type") {
        usageCount = await prisma.forumPost.count({ where: { type: existing.key } });
      } else {
        usageCount = await prisma.forumPost.count({ where: { category: existing.key } });
      }
    } else if (existing.scope === "market_type" || existing.scope === "market_category") {
      if (existing.scope === "market_type") {
        usageCount = await prisma.marketItem.count({ where: { type: existing.key } });
      } else {
        usageCount = await prisma.marketItem.count({ where: { category: existing.key } });
      }
    }

    await prisma.category.delete({ where: { id } });

    return NextResponse.json({ success: true, usageCount });
  } catch {
    return NextResponse.json({ message: "删除失败" }, { status: 500 });
  }
}
