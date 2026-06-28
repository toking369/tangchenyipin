import { createServer } from "http";
import { parse } from "url";
import next from "next";
import { Server } from "socket.io";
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

  const io = new Server(httpServer, {
    cors: {
      origin: "*",
      methods: ["GET", "POST"],
    },
    path: "/api/socketio",
  });

  // 在线用户追踪: groupId -> Map<socketId, userInfo>
  const onlineUsers = new Map<string, Map<string, { userId: string; userName: string; roomNumber: string }>>();

  function getOnlineList(groupId: string) {
    const room = onlineUsers.get(groupId);
    if (!room) return [];
    return Array.from(room.values());
  }

  function broadcastOnlineUpdate(groupId: string) {
    const list = getOnlineList(groupId);
    io.to(`group:${groupId}`).emit("online-update", list);
  }

  function removeUserFromAllGroups(socketId: string) {
    const affectedGroups: string[] = [];
    for (const [groupId, room] of onlineUsers) {
      if (room.has(socketId)) {
        room.delete(socketId);
        affectedGroups.push(groupId);
        if (room.size === 0) onlineUsers.delete(groupId);
      }
    }
    return affectedGroups;
  }

  // 群组房间管理
  io.on("connection", (socket) => {
    console.log(`用户连接: ${socket.id}`);

    // 加入群组（附带用户信息用于在线追踪）
    socket.on("join-group", (data: { groupId: string; userId: string; userName: string; roomNumber: string }) => {
      const groupId = typeof data === "string" ? data : data.groupId;
      const roomName = `group:${groupId}`;
      socket.join(roomName);

      // 存储用户在线信息
      if (typeof data !== "string" && data.userId) {
        if (!onlineUsers.has(groupId)) onlineUsers.set(groupId, new Map());
        onlineUsers.get(groupId)!.set(socket.id, {
          userId: data.userId,
          userName: data.userName,
          roomNumber: data.roomNumber,
        });
        broadcastOnlineUpdate(groupId);
      }

      socket.to(roomName).emit("user-joined", {
        userId: socket.data.userId,
        timestamp: new Date().toISOString(),
      });
    });

    // 离开群组
    socket.on("leave-group", (groupId: string) => {
      socket.leave(`group:${groupId}`);
      const room = onlineUsers.get(groupId);
      if (room) {
        room.delete(socket.id);
        if (room.size === 0) onlineUsers.delete(groupId);
        broadcastOnlineUpdate(groupId);
      }
    });

    // 请求在线用户列表
    socket.on("request-online-users", (groupId: string) => {
      socket.emit("online-update", getOnlineList(groupId));
    });

    // 发送消息
    socket.on("send-message", (data: {
      groupId: string;
      content: string;
      userId: string;
      userName: string;
      roomNumber: string;
      type?: string;
    }) => {
      const message = {
        ...data,
        id: `msg_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
        createdAt: new Date().toISOString(),
        type: data.type || "text",
      };
      // 广播给群组内其他成员（排除发送者；发送者已通过 REST 追加，避免重复）
      socket.to(`group:${data.groupId}`).emit("new-message", message);
    });

    // 正在输入
    socket.on("typing", (data: { groupId: string; userName: string }) => {
      socket.to(`group:${data.groupId}`).emit("user-typing", {
        userName: data.userName,
        socketId: socket.id,
      });
    });

    socket.on("stop-typing", (data: { groupId: string }) => {
      socket.to(`group:${data.groupId}`).emit("user-stop-typing", {
        socketId: socket.id,
      });
    });

    // 认证
    socket.on("authenticate", (data: { userId: string }) => {
      socket.data.userId = data.userId;
    });

    socket.on("disconnect", () => {
      console.log(`用户断开: ${socket.id}`);
      const affected = removeUserFromAllGroups(socket.id);
      affected.forEach((gid) => broadcastOnlineUpdate(gid));
    });
  });

  (globalThis as any).io = io;

  httpServer.listen(port, () => {
    console.log(`> 汤臣一品社区平台已启动: http://${hostname}:${port}`);
  });
});
