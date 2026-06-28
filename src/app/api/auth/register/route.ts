import { NextResponse } from "next/server";
import bcrypt from "bcryptjs";
import { prisma } from "@/lib/prisma";

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const { name, account, password, roomArea, roomBuilding, roomUnit, roomNumber, inviteCode } = body;

    // 验证必填字段
    if (!name || !account || !password || !roomArea || !roomBuilding || !roomUnit || !inviteCode) {
      return NextResponse.json({ message: "请填写完整信息" }, { status: 400 });
    }

    // 验证账号格式：4-8位，字母+数字，首位字母
    if (!/^[a-zA-Z][a-zA-Z0-9]{3,7}$/.test(account)) {
      return NextResponse.json({ message: "账号格式不正确（4-8位字母+数字，首位字母）" }, { status: 400 });
    }

    // 验证密码长度
    if (password.length < 6) {
      return NextResponse.json({ message: "密码至少6位" }, { status: 400 });
    }

    // 验证房号的 roomUnit 格式：4位数字，后两位 01-04
    if (!/^\d{4}$/.test(roomUnit)) {
      return NextResponse.json({ message: "房号格式错误" }, { status: 400 });
    }
    const roomNum = parseInt(roomUnit.slice(2));
    if (roomNum < 1 || roomNum > 4) {
      return NextResponse.json({ message: "每层最多4个房间，房号后两位需为01-04" }, { status: 400 });
    }

    // 验证邀请码
    const invite = await prisma.inviteCode.findUnique({ where: { code: inviteCode } });
    if (!invite) {
      return NextResponse.json({ message: "邀请码不存在" }, { status: 400 });
    }
    if (new Date() > new Date(invite.expiresAt)) {
      return NextResponse.json({ message: "邀请码已过期" }, { status: 400 });
    }

    // 检查账号是否已存在
    const existingAccount = await prisma.user.findUnique({ where: { account } });
    if (existingAccount) {
      return NextResponse.json({ message: "该账号已被注册" }, { status: 400 });
    }

    // 检查昵称是否已存在（昵称唯一）
    const existingName = await prisma.user.findUnique({ where: { name } });
    if (existingName) {
      return NextResponse.json({ message: "该昵称已被占用，请更换" }, { status: 400 });
    }

    // 检查房号注册人数（每房最多2个账号）
    const roomUserCount = await prisma.user.count({ where: { roomNumber } });
    if (roomUserCount >= 2) {
      return NextResponse.json({ message: `该房号 ${roomNumber} 已满2个注册名额` }, { status: 400 });
    }

    // 创建用户
    const hashedPassword = await bcrypt.hash(password, 12);

    const user = await prisma.user.create({
      data: {
        name,
        account,
        password: hashedPassword,
        roomArea,
        roomBuilding: parseInt(roomBuilding),
        roomUnit,
        roomNumber,
        invitedBy: invite.generatedBy,
        role: "resident",
        status: "active",
      },
    });

    return NextResponse.json({
      message: "注册成功",
      user: { id: user.id, name: user.name, roomNumber: user.roomNumber },
    });
  } catch (error: any) {
    console.error("Registration error:", error);
    return NextResponse.json({ message: "注册失败，请稍后重试" }, { status: 500 });
  }
}
