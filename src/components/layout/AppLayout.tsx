"use client";

import { useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { signOut, useSession } from "next-auth/react";
import { useTheme } from "@/components/providers/ThemeProvider";
import {
  Home,
  MessageSquare,
  ShoppingBag,
  BarChart3,
  Megaphone,
  User,
  Menu,
  X,
  LogOut,
  Shield,
  Building2,
  Sun,
  Moon,
  StickyNote,
} from "lucide-react";

const navItems = [
  { href: "/", icon: Home, label: "首页" },
  { href: "/forum", icon: StickyNote, label: "贴吧" },
  { href: "/market", icon: ShoppingBag, label: "二手" },
  { href: "/votes", icon: BarChart3, label: "投票" },
  { href: "/announcements", icon: Megaphone, label: "公告" },
  { href: "/chat", icon: MessageSquare, label: "群聊" },
  { href: "/profile", icon: User, label: "我的" },
];

export default function AppLayout({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const router = useRouter();
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [showLogoutModal, setShowLogoutModal] = useState(false);
  const [loggingOut, setLoggingOut] = useState(false);

  async function handleSignOut() {
    setLoggingOut(true);
    await signOut({ redirect: false });
    router.push("/login");
  }

  return (
    <div className="min-h-screen bg-background flex">
      {/* 退出确认弹窗 */}
      {showLogoutModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          {/* 遮罩 */}
          <div
            className="absolute inset-0 bg-black/40 backdrop-blur-[2px] transition-opacity"
            onClick={() => !loggingOut && setShowLogoutModal(false)}
          />
          {/* 弹窗卡片 */}
          <div className="relative bg-card rounded-[2.5rem] shadow-[0_20px_60px_-20px_rgba(0,0,0,0.3)] ring-1 ring-border/50 w-full max-w-sm overflow-hidden z-10 animate-in fade-in zoom-in-95 duration-200">
            <div className="px-8 pt-10 pb-8 flex flex-col items-center text-center">
              {/* 图标 */}
              <div className="mb-6">
                <div className="w-20 h-20 rounded-[2rem] bg-rose-50 dark:bg-rose-500/10 flex items-center justify-center ring-1 ring-rose-200/50 dark:ring-rose-500/20">
                  <LogOut className="w-9 h-9 text-rose-500 dark:text-rose-400" />
                </div>
              </div>

              {/* 标题 */}
              <h2 className="text-[22px] font-bold text-foreground tracking-tight mb-2.5">
                退出登录
              </h2>
              
              {/* 描述 */}
              <p className="text-[15px] text-muted-foreground leading-relaxed max-w-[260px]">
                您将退出汤臣一品社区平台，<br />
                退出后需要重新登录才能访问
              </p>

              {/* 分割线 */}
              <div className="w-full h-px bg-border/60 my-7" />

              {/* 按钮 */}
              <div className="w-full space-y-3">
                <button
                  onClick={() => setShowLogoutModal(false)}
                  disabled={loggingOut}
                  className="w-full h-[46px] rounded-2xl bg-secondary hover:bg-secondary/80 text-foreground text-[15px] font-medium transition-all duration-200 disabled:opacity-50"
                >
                  继续浏览
                </button>
                <button
                  onClick={handleSignOut}
                  disabled={loggingOut}
                  className="w-full h-[46px] rounded-2xl bg-rose-500 hover:bg-rose-600 active:bg-rose-700 text-white text-[15px] font-medium transition-all duration-200 disabled:opacity-50 flex items-center justify-center gap-2 shadow-sm shadow-rose-500/20"
                >
                  {loggingOut ? (
                    <>
                      <span className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                      正在退出...
                    </>
                  ) : (
                    <>
                      <LogOut className="w-4 h-4" />
                      确认退出
                    </>
                  )}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* 侧边栏 - 桌面端 */}
      {/* 侧边栏 - 桌面端 */}
      <aside className="hidden lg:flex flex-col w-64 bg-sidebar fixed h-full z-30 shadow-[inset_-1px_0_0_rgba(0,0,0,0.04)] dark:shadow-none dark:border-r dark:border-border">
        <SidebarContent
          pathname={pathname}
          router={router}
          onSignOut={() => setShowLogoutModal(true)}
        />
      </aside>

      {/* 主内容区 */}
      <main className="flex-1 lg:ml-64 min-h-screen">
        {/* 顶部导航 - 手机端 */}
        <header className="lg:hidden sticky top-0 z-20 bg-white/80 backdrop-blur-xl border-b border-black/[0.04] dark:bg-card/80 dark:border-border">
          <div className="flex items-center justify-between px-4 h-14">
            <Link href="/" className="flex items-center gap-2">
              <Building2 className="w-5 h-5 text-primary" />
              <span className="font-bold gold-text text-sm">汤臣一品</span>
            </Link>
            <button
              onClick={() => setSidebarOpen(!sidebarOpen)}
              className="p-2 rounded-lg hover:bg-muted transition-colors"
            >
              {sidebarOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </button>
          </div>
        </header>

        {/* 侧边栏移动端遮罩 */}
        {sidebarOpen && (
          <div
            className="lg:hidden fixed inset-0 bg-black/50 z-30"
            onClick={() => setSidebarOpen(false)}
          />
        )}

        {/* 侧边栏 - 移动端 */}
        <aside
          className={`lg:hidden fixed inset-y-0 left-0 z-40 w-64 bg-sidebar transform transition-transform duration-200 shadow-2xl dark:shadow-none dark:border-r dark:border-border ${
            sidebarOpen ? "translate-x-0" : "-translate-x-full"
          }`}
        >
          <div className="flex items-center justify-between px-4 h-14 border-b border-black/[0.04] dark:border-border">
            <Link href="/" className="flex items-center gap-2" onClick={() => setSidebarOpen(false)}>
              <Building2 className="w-5 h-5 text-primary" />
              <span className="font-bold gold-text text-sm">汤臣一品</span>
            </Link>
            <button onClick={() => setSidebarOpen(false)} className="p-2">
              <X className="w-5 h-5" />
            </button>
          </div>
          <div className="overflow-y-auto h-[calc(100vh-3.5rem)]">
            <SidebarContent
              pathname={pathname}
              router={router}
              onSignOut={() => setShowLogoutModal(true)}
              onNavClick={() => setSidebarOpen(false)}
            />
          </div>
        </aside>

        {/* 页面内容 */}
        <div className="p-4 md:p-6 lg:p-8">
          {children}
        </div>
      </main>
    </div>
  );
}

function SidebarContent({
  pathname,
  router,
  onSignOut,
  onNavClick,
}: {
  pathname: string;
  router: ReturnType<typeof useRouter>;
  onSignOut: () => void;
  onNavClick?: () => void;
}) {
  const { theme, toggleTheme } = useTheme();
  const { data: session } = useSession();
  const role = (session?.user as any)?.role;
  const isAdmin = role === "admin" || role === "committee";

  return (
    <div className="flex flex-col h-full">
      {/* Logo */}
      <div className="px-6 py-5 border-b border-black/[0.04] dark:border-border">
        <Link href="/" className="flex items-center gap-2" onClick={onNavClick}>
          <div className="w-9 h-9 rounded-xl bg-primary/10 border border-primary/20 flex items-center justify-center">
            <Building2 className="w-5 h-5 text-primary" />
          </div>
          <div>
            <h1 className="font-bold gold-text">汤臣一品</h1>
            <p className="text-[10px] text-muted-foreground">上海·陆家嘴</p>
          </div>
        </Link>
      </div>

      {/* 导航列表 */}
      <nav className="flex-1 px-3 py-4 space-y-1">
        {navItems.map((item) => {
          const isActive = pathname === item.href;
          return (
            <Link
              key={item.href}
              href={item.href}
              onClick={onNavClick}
              className={`flex items-center gap-3 px-3 py-2.5 rounded-lg transition-all ${
                isActive
                  ? "bg-primary/10 text-primary border border-primary/20"
                  : "text-muted-foreground hover:text-foreground hover:bg-muted/50"
              }`}
            >
              <item.icon className="w-5 h-5" />
              <span className="font-medium text-sm">{item.label}</span>
              {isActive && (
                <div className="ml-auto w-1.5 h-1.5 rounded-full bg-primary" />
              )}
            </Link>
          );
        })}
      </nav>

      {/* 底部 */}
      <div className="px-3 py-4 border-t border-black/[0.04] dark:border-border space-y-1">
        <button
          onClick={toggleTheme}
          className="flex items-center gap-3 px-3 py-2.5 rounded-lg text-muted-foreground hover:text-foreground hover:bg-muted/50 transition-all w-full"
        >
          {theme === "dark" ? (
            <Sun className="w-5 h-5" />
          ) : (
            <Moon className="w-5 h-5" />
          )}
          <span className="font-medium text-sm">
            {theme === "dark" ? "浅色模式" : "深色模式"}
          </span>
        </button>
        {isAdmin && (
          <Link
            href="/admin"
            onClick={onNavClick}
            className={`flex items-center gap-3 px-3 py-2.5 rounded-lg transition-all ${
              pathname.startsWith("/admin")
                ? "bg-primary/10 text-primary border border-primary/20"
                : "text-muted-foreground hover:text-foreground hover:bg-muted/50"
            }`}
          >
            <Shield className="w-5 h-5" />
            <span className="font-medium text-sm">管理后台</span>
          </Link>
        )}
        <button
          onClick={onSignOut}
          className="flex items-center gap-3 px-3 py-2.5 rounded-lg text-muted-foreground hover:text-destructive hover:bg-destructive/10 transition-all w-full"
        >
          <LogOut className="w-5 h-5" />
          <span className="font-medium text-sm">退出登录</span>
        </button>
      </div>
    </div>
  );
}
