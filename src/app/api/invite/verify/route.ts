import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const code = searchParams.get("code");

  if (!code) {
    return NextResponse.json({ valid: false, message: "缺少邀请码参数" });
  }

  const invite = await prisma.inviteCode.findUnique({ where: { code } });

  if (!invite) {
    return NextResponse.json({ valid: false, message: "邀请码不存在" });
  }

  if (new Date() > new Date(invite.expiresAt)) {
    return NextResponse.json({ valid: false, message: "邀请码已过期" });
  }

  return NextResponse.json({ valid: true, message: "邀请码有效" });
}
