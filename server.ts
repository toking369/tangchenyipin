import { createServer } from "http";
import { parse } from "url";
import next from "next";
import { readFile, stat } from "fs/promises";
import { join, extname } from "path";

// Turbopack 与 better-sqlite3 原生模块不兼容，开发环境禁用 Turbopack
if (process.env.NODE_ENV !== "production") {
  process.env.NEXT_NO_TURBOPACK = "1";
}

const dev = process.env.NODE_ENV !== "production";
const hostname = "localhost";
const port = 3000;

const app = next({ dev, hostname, port });
const handle = app.getRequestHandler();

// 运行时上传的文件放在 public/uploads 下，production 模式 Next 不会静态服务
// 运行时新增的文件，这里手动读盘返回。
const MIME: Record<string, string> = {
  ".png": "image/png",
  ".jpg": "image/jpeg",
  ".jpeg": "image/jpeg",
  ".gif": "image/gif",
  ".webp": "image/webp",
  ".svg": "image/svg+xml",
};

async function serveUpload(req: any, res: any, parsedUrl: any) {
  const pathname = decodeURIComponent(parsedUrl.pathname || "");
  // 严格限制在 public/uploads 下，防止路径穿越
  const filePath = join(process.cwd(), "public", pathname);
  const uploadsRoot = join(process.cwd(), "public", "uploads");
  if (!filePath.startsWith(uploadsRoot)) {
    res.statusCode = 403;
    res.end("Forbidden");
    return;
  }
  try {
    const st = await stat(filePath);
    if (!st.isFile()) throw new Error("not a file");
    const data = await readFile(filePath);
    res.statusCode = 200;
    res.setHeader("Content-Type", MIME[extname(filePath).toLowerCase()] || "application/octet-stream");
    res.setHeader("Content-Length", st.size);
    res.setHeader("Cache-Control", "public, max-age=604800");
    res.end(data);
  } catch {
    res.statusCode = 404;
    res.end("Not Found");
  }
}

app.prepare().then(() => {
  const httpServer = createServer(async (req, res) => {
    const parsedUrl = parse(req.url!, true);
    const pathname = parsedUrl.pathname || "";
    // 运行时上传的静态文件由这里直接读盘服务，绕过 Next 的 request handler
    if (pathname.startsWith("/uploads/")) {
      await serveUpload(req, res, parsedUrl);
      return;
    }
    handle(req, res, parsedUrl);
  });

  httpServer.listen(port, () => {
    console.log(`> 汤臣一品社区平台已启动: http://${hostname}:${port}`);
  });
});
