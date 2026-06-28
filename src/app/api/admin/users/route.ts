import { NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

export async function GET() {
  const session = await auth();
  if (!session?.user) return NextResponse.json({ message: "未登录" }, { status: 401 });

  const role = (session.user as any).role;
  if (role !== "admin" && role !== "committee") {
    return NextResponse.json({ message: "无权访问" }, { status: 403 });
  }

  const users = await prisma.user.findMany({
    orderBy: { createdAt: "desc" },
    select: {
      id: true,
      name: true,
      account: true,
      roomNumber: true,
      roomArea: true,
      roomBuilding: true,
      roomUnit: true,
      role: true,
      status: true,
      invitedBy: true,
      createdAt: true,
    },
  });

  return NextResponse.json({ users });
}

export async function PUT(request: Request) {
  const session = await auth();
  if (!session?.user) return NextResponse.json({ message: "未登录" }, { status: 401 });

  const role = (session.user as any).role;
  if (role !== "admin") {
    return NextResponse.json({ message: "无权操作" }, { status: 403 });
  }

  const body = await request.json();
  const { userId, status, role: newRole } = body;

  if (!userId) {
    return NextResponse.json({ message: "参数不完整" }, { status: 400 });
  }

  // 至少传 status 或 role 之一
  if (!status && !newRole) {
    return NextResponse.json({ message: "参数不完整" }, { status: 400 });
  }

  // 不能改自己的角色（避免管理员把自己降级导致无管理员）
  if (newRole && userId === (session.user as any).id) {
    return NextResponse.json({ message: "不能修改自己的角色" }, { status: 400 });
  }

  // 角色校验：只能设为 committee/property/resident，不能设为 admin（避免权限提升）
  if (newRole && !["committee", "property", "resident"].includes(newRole)) {
    return NextResponse.json({ message: "无效的角色" }, { status: 400 });
  }

  const data: { status?: string; role?: string } = {};
  if (status) data.status = status;
  if (newRole) data.role = newRole;

  const user = await prisma.user.update({
    where: { id: userId },
    data,
  });

  return NextResponse.json({ user });
}
