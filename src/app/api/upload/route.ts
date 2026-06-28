import { NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { writeFile, mkdir } from "fs/promises";
import { join } from "path";
import { v4 as uuidv4 } from "uuid";

const MAX_SIZE = 10 * 1024 * 1024; // 10MB per image
const ALLOWED_TYPES = ["image/jpeg", "image/png", "image/webp", "image/gif"];

export async function POST(request: Request) {
  const session = await auth();
  if (!session?.user) return NextResponse.json({ message: "未登录" }, { status: 401 });

  try {
    const formData = await request.formData();
    const files = formData.getAll("files") as File[];

    if (!files.length) return NextResponse.json({ message: "请选择图片" }, { status: 400 });
    if (files.length > 9) return NextResponse.json({ message: "最多上传9张图片" }, { status: 400 });

    const uploadDir = join(process.cwd(), "public", "uploads", "market");
    await mkdir(uploadDir, { recursive: true });

    const urls: string[] = [];

    for (const file of files) {
      if (!ALLOWED_TYPES.includes(file.type)) {
        return NextResponse.json({ message: `不支持的图片格式: ${file.type}` }, { status: 400 });
      }
      if (file.size > MAX_SIZE) {
        return NextResponse.json({ message: "单张图片不能超过10MB" }, { status: 400 });
      }

      const ext = file.name.split(".").pop() || "jpg";
      const filename = `${uuidv4()}.${ext}`;
      const buffer = Buffer.from(await file.arrayBuffer());
      await writeFile(join(uploadDir, filename), buffer);
      urls.push(`/uploads/market/${filename}`);
    }

    return NextResponse.json({ urls });
  } catch {
    return NextResponse.json({ message: "上传失败，请重试" }, { status: 500 });
  }
}
