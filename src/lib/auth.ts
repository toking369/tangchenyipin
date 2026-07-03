import NextAuth from "next-auth";
import Credentials from "next-auth/providers/credentials";
import { prisma } from "@/lib/prisma";
import bcrypt from "bcryptjs";

// User 存在性检查的内存缓存（module-level 局部变量，避免被 Next.js dev server tree-shake）。
// 在 User 被删除后，孤儿 session 最迟会在 60s 后自动失效。
const userExistsCache = new Map<string, { exists: boolean; ts: number }>();
const CACHE_TTL_MS = 60_000;

export const { handlers, auth, signIn, signOut } = NextAuth({
  providers: [
    Credentials({
      name: "credentials",
      credentials: {
        account: { label: "账号", type: "text" },
        password: { label: "密码", type: "password" },
        rememberMe: { label: "记住我", type: "text" },
      },
      async authorize(credentials) {
        if (!credentials?.account || !credentials?.password) return null;

        const account = credentials.account as string;
        const password = credentials.password as string;
        const rememberMe = (credentials.rememberMe as string) === "true";

        const user = await prisma.user.findUnique({ where: { account } });
        if (!user) return null;
        if (user.status === "disabled") return null;

        const isValid = await bcrypt.compare(password, user.password);
        if (!isValid) return null;

        return {
          id: user.id,
          name: user.name,
          account: user.account,
          roomNumber: user.roomNumber,
          roomArea: user.roomArea,
          roomBuilding: user.roomBuilding,
          roomUnit: user.roomUnit,
          role: user.role,
          status: user.status,
          invitedBy: user.invitedBy,
          nameUpdatedAt: user.nameUpdatedAt,
          rememberMe,
        };
      },
    }),
  ],
  callbacks: {
    async jwt({ token, user }) {
      // 首次登录：记录 rememberMe 标记和登录时间
      if (user) {
        token.id = user.id;
        token.account = (user as any).account;
        token.roomNumber = (user as any).roomNumber;
        token.roomArea = (user as any).roomArea;
        token.roomBuilding = (user as any).roomBuilding;
        token.roomUnit = (user as any).roomUnit;
        token.role = (user as any).role;
        token.status = (user as any).status;
        token.nameUpdatedAt = (user as any).nameUpdatedAt;
        token.rememberMe = (user as any).rememberMe;
        token.loginAt = Date.now();
        return token;
      }
      // 后续请求：未勾选"记住我"的会话，超过 1 天则强制过期
      if (token.rememberMe === false && token.loginAt) {
        const ageSeconds = (Date.now() - (token.loginAt as number)) / 1000;
        if (ageSeconds > 24 * 60 * 60) {
          // 返回空 token 触发登出（清掉关键字段）
          return {} as any;
        }
      }
      return token;
    },
    async session({ session, token }) {
      // token 被清空（未记住我且超时）→ 返回无效 session 触发重定向到登录页
      if (!token.id) {
        return { ...session, user: undefined as any } as any;
      }
      // User 可能已被删除（孤儿 session）→ 强制失效，要求重新登录
      // 检查逻辑直接 inline 在 callback 内，缓存变量通过 module-level 闭包访问
      const userId = token.id as string;
      const cached = userExistsCache.get(userId);
      let exists: boolean;
      if (cached && Date.now() - cached.ts < CACHE_TTL_MS) {
        exists = cached.exists;
      } else {
        const u = await prisma.user.findUnique({
          where: { id: userId },
          select: { id: true },
        });
        exists = !!u;
        userExistsCache.set(userId, { exists, ts: Date.now() });
      }
      if (!exists) {
        return { ...session, user: undefined as any } as any;
      }
      if (session.user) {
        (session.user as any).id = token.id;
        (session.user as any).account = token.account;
        (session.user as any).roomNumber = token.roomNumber;
        (session.user as any).roomArea = token.roomArea;
        (session.user as any).roomBuilding = token.roomBuilding;
        (session.user as any).roomUnit = token.roomUnit;
        (session.user as any).role = token.role;
        (session.user as any).status = token.status;
        (session.user as any).nameUpdatedAt = token.nameUpdatedAt;
      }
      return session;
    },
  },
  pages: {
    signIn: "/login",
  },
  session: {
    strategy: "jwt",
    maxAge: 30 * 24 * 60 * 60, // 30 天（勾选"记住我"时的上限）
  },
  secret: process.env.AUTH_SECRET,
});
