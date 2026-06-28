import { NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

export async function GET(request: Request) {
  const session = await auth();
  if (!session?.user) return NextResponse.json({ message: "未登录" }, { status: 401 });

  const { searchParams } = new URL(request.url);
  const type = searchParams.get("type");
  const category = searchParams.get("category");
  const id = searchParams.get("id");

  // 获取单条详情
  if (id) {
    const item = await prisma.marketItem.findUnique({
      where: { id },
      include: {
        user: { select: { id: true, name: true, avatar: true } },
      },
    });
    if (!item) return NextResponse.json({ message: "不存在" }, { status: 404 });
    return NextResponse.json({ item });
  }

  const where: any = {};
  if (type) where.type = type;
  if (category) where.category = category;

  const include = {
    user: { select: { id: true, name: true, avatar: true } },
  };

  // 在售商品在前，已售商品在后，各自按时间倒序，不展示已下架
  const [activeItems, soldItems] = await Promise.all([
    prisma.marketItem.findMany({
      where: { ...where, status: "active" },
      orderBy: { createdAt: "desc" },
      include,
    }),
    prisma.marketItem.findMany({
      where: { ...where, status: "sold" },
      orderBy: { createdAt: "desc" },
      include,
    }),
  ]);

  const items = [...activeItems, ...soldItems];

  return NextResponse.json({ items });
}

export async function POST(request: Request) {
  const session = await auth();
  if (!session?.user) return NextResponse.json({ message: "未登录" }, { status: 401 });

  const userId = (session.user as any).id;
  const body = await request.json();
  const { type, category, title, description, price, contact, images } = body;

  if (!title) return NextResponse.json({ message: "请输入标题" }, { status: 400 });

  // 从数据库获取有效分类
  const [validTypes, validCategories] = await Promise.all([
    prisma.category.findMany({ where: { scope: "market_type" }, select: { key: true } }),
    prisma.category.findMany({ where: { scope: "market_category" }, select: { key: true } }),
  ]);
  const validTypeKeys = validTypes.map((c) => c.key);
  const validCategoryKeys = validCategories.map((c) => c.key);

  const item = await prisma.marketItem.create({
    data: {
      type: validTypeKeys.includes(type) ? type : (validTypeKeys[0] || "sell"),
      category: validCategoryKeys.includes(category) ? category : (validCategoryKeys[0] || "other"),
      title,
      description: description || "",
      price: price || null,
      contact: contact || "",
      userId,
      images: JSON.stringify(Array.isArray(images) ? images.slice(0, 9) : []),
    },
    include: {
      user: { select: { id: true, name: true, avatar: true } },
    },
  });

  return NextResponse.json({ item });
}

export async function PUT(request: Request) {
  const session = await auth();
  if (!session?.user) return NextResponse.json({ message: "未登录" }, { status: 401 });

  const userId = (session.user as any).id;
  const role = (session.user as any).role;
  const body = await request.json();
  const { id, status, title, type, category, description, price, contact, images } = body;

  if (!id) return NextResponse.json({ message: "参数不完整" }, { status: 400 });

  const item = await prisma.marketItem.findUnique({ where: { id } });
  if (!item) return NextResponse.json({ message: "不存在" }, { status: 404 });
  // 仅作者本人或管理员可操作
  if (item.userId !== userId && role !== "admin" && role !== "committee") {
    return NextResponse.json({ message: "无权操作" }, { status: 403 });
  }

  // 仅切换状态（上架/下架/售出）
  if (status && !title) {
    if (!["active", "sold", "removed"].includes(status)) {
      return NextResponse.json({ message: "无效状态" }, { status: 400 });
    }
    await prisma.marketItem.update({ where: { id }, data: { status } });
    return NextResponse.json({ message: "success", status });
  }

  // 编辑内容
  if (title === undefined && !status) {
    return NextResponse.json({ message: "参数不完整" }, { status: 400 });
  }

  // 从数据库获取有效分类
  const [validTypes, validCategories] = await Promise.all([
    prisma.category.findMany({ where: { scope: "market_type" }, select: { key: true } }),
    prisma.category.findMany({ where: { scope: "market_category" }, select: { key: true } }),
  ]);
  const validTypeKeys = validTypes.map((c) => c.key);
  const validCategoryKeys = validCategories.map((c) => c.key);

  const updateData: any = {};
  if (title !== undefined) updateData.title = title?.trim() || item.title;
  if (type !== undefined) updateData.type = validTypeKeys.includes(type) ? type : item.type;
  if (category !== undefined) updateData.category = validCategoryKeys.includes(category) ? category : item.category;
  if (description !== undefined) updateData.description = description;
  if (price !== undefined) updateData.price = price ? parseFloat(price) : null;
  if (contact !== undefined) updateData.contact = contact;
  if (images !== undefined) {
    updateData.images = JSON.stringify(Array.isArray(images) ? images.slice(0, 9) : []);
  }
  if (status) updateData.status = status;

  if (!updateData.title && updateData.title === "") {
    return NextResponse.json({ message: "标题不能为空" }, { status: 400 });
  }

  const updated = await prisma.marketItem.update({
    where: { id },
    data: updateData,
    include: {
      user: { select: { id: true, name: true, avatar: true } },
    },
  });

  return NextResponse.json({ message: "success", item: updated });
}

// 管理员删除二手交易
export async function DELETE(request: Request) {
  const session = await auth();
  if (!session?.user) return NextResponse.json({ message: "未登录" }, { status: 401 });

  const userId = (session.user as any).id;
  const role = (session.user as any).role;
  const { searchParams } = new URL(request.url);
  const id = searchParams.get("id");

  if (!id) return NextResponse.json({ message: "参数不完整" }, { status: 400 });

  const item = await prisma.marketItem.findUnique({ where: { id } });
  if (!item) return NextResponse.json({ message: "不存在" }, { status: 404 });
  // 仅作者本人或管理员可删除
  if (item.userId !== userId && role !== "admin" && role !== "committee") {
    return NextResponse.json({ message: "无权操作" }, { status: 403 });
  }

  await prisma.marketItem.delete({ where: { id } });
  return NextResponse.json({ success: true });
}
