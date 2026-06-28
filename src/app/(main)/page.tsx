import Link from "next/link";
import { auth } from "@/lib/auth";
import { redirect } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { formatDistanceToNow, format } from "date-fns";
import { zhCN } from "date-fns/locale";
import {
  Building2,
  MessageSquare,
  ShoppingBag,
  BarChart3,
  Megaphone,
  Users,
  Clock,
  ArrowRight,
  ArrowUpRight,
  Bell,
} from "lucide-react";

export const dynamic = "force-dynamic";

const announcementCategory: Record<string, { label: string; urgent?: boolean }> = {
  committee: { label: "业委会" },
  property: { label: "物业" },
  news: { label: "新闻" },
  urgent: { label: "紧急", urgent: true },
};

export default async function DashboardPage() {
  const session = await auth();
  if (!session?.user) redirect("/login");

  const [announcements, activeVotes, userCount, announcementCount] = await Promise.all([
    prisma.announcement.findMany({
      take: 3,
      orderBy: [{ isPinned: "desc" }, { createdAt: "desc" }],
      include: { creator: { select: { name: true } } },
    }),
    prisma.vote.findMany({
      where: { endAt: { gt: new Date() } },
      take: 3,
      orderBy: { createdAt: "desc" },
      include: { _count: { select: { records: true } } },
    }),
    prisma.user.count({ where: { status: "active" } }),
    prisma.announcement.count(),
  ]);

  const user = session.user as any;
  const dateStr = format(new Date(), "yyyy年M月d日 EEEE", { locale: zhCN });

  return (
    <div className="space-y-6">
      {/* 欢迎横幅 */}
      <div className="relative overflow-hidden rounded-2xl gold-border bg-gradient-to-br from-amber-50/80 via-white to-orange-50/40 dark:from-card dark:via-card dark:to-primary/8 p-6 md:p-8">
        <div className="absolute top-0 right-0 w-80 h-80 bg-amber-200/25 dark:bg-primary/8 rounded-full blur-3xl -translate-y-1/3 translate-x-1/3 pointer-events-none" />
        <div className="absolute bottom-0 left-0 w-48 h-48 bg-amber-100/20 dark:bg-primary/5 rounded-full blur-2xl translate-y-1/3 -translate-x-1/4 pointer-events-none" />
        <div className="relative z-10 flex flex-col md:flex-row md:items-center md:justify-between gap-6">
          <div className="flex items-center gap-4">
            <div className="w-14 h-14 rounded-2xl bg-gradient-to-br from-primary/20 to-primary/5 border border-primary/20 flex items-center justify-center flex-shrink-0">
              <Building2 className="w-7 h-7 text-primary" />
            </div>
            <div>
              <h1 className="text-2xl md:text-3xl font-bold gold-text">欢迎回到社区</h1>
              <div className="flex items-center gap-2 mt-1.5 text-sm text-muted-foreground">
                <span className="font-medium text-foreground/80">{user.name}</span>
                {user.roomNumber && (
                  <>
                    <span className="text-primary/60">·</span>
                    <span className="inline-flex items-center rounded-full bg-primary/10 border border-primary/20 px-2.5 py-0.5 text-[11px] text-primary font-medium">
                      {user.roomNumber}
                    </span>
                  </>
                )}
              </div>
            </div>
          </div>
          <div className="rounded-xl bg-background/40 backdrop-blur-sm border border-border/50 px-4 py-3">
            <p className="text-[11px] text-muted-foreground">{dateStr}</p>
            <div className="flex items-center gap-3 mt-1 text-xs">
              <span className="flex items-center gap-1">
                <Users className="w-3 h-3 text-primary" />
                <span className="font-semibold text-foreground">{userCount}</span>
                <span className="text-muted-foreground">居民</span>
              </span>
              <span className="text-muted-foreground/40">|</span>
              <span className="flex items-center gap-1">
                <Megaphone className="w-3 h-3 text-primary" />
                <span className="font-semibold text-foreground">{announcementCount}</span>
                <span className="text-muted-foreground">公告</span>
              </span>
            </div>
          </div>
        </div>
        <p className="relative z-10 text-sm text-muted-foreground max-w-xl mt-5 leading-relaxed">
          汤臣一品社区平台为居民提供实时沟通、事务决策、资源分享等一站式服务，让邻里生活更美好。
        </p>
      </div>

      {/* 快捷入口 */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-3 md:gap-4">
        <QuickLink href="/chat" icon={MessageSquare} label="实时群聊" desc="在线沟通" />
        <QuickLink href="/market" icon={ShoppingBag} label="二手交易" desc="买卖置换" />
        <QuickLink href="/votes" icon={BarChart3} label="社区投票" desc="民主决策" />
        <QuickLink href="/announcements" icon={Megaphone} label="社区公告" desc="最新动态" />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* 公告通知 */}
        <div className="lg:col-span-2 space-y-4">
          <SectionTitle icon={Bell} title="社区公告" href="/announcements" />
          <div className="space-y-3">
            {announcements.length === 0 ? (
              <div className="flex flex-col items-center justify-center py-10 text-muted-foreground bg-card rounded-xl border border-border">
                <Megaphone className="w-12 h-12 text-muted-foreground/20 mb-2" />
                <p className="text-sm">暂无公告</p>
              </div>
            ) : (
              announcements.map((a) => {
                const cat = announcementCategory[a.category] || { label: "新闻" };
                const isUrgent = cat.urgent;
                const leftBorder = a.isPinned
                  ? "border-l-primary"
                  : isUrgent
                  ? "border-l-destructive"
                  : "border-l-transparent";
                return (
                  <Link
                    key={a.id}
                    href="/announcements"
                    className={`block bg-card rounded-xl p-4 card-hover border border-border border-l-2 ${leftBorder}`}
                  >
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2 mb-1.5">
                        <span
                          className={`inline-flex items-center rounded-full px-2 py-0.5 text-[10px] font-medium ${
                            isUrgent
                              ? "bg-destructive/10 text-destructive border border-destructive/20"
                              : "bg-primary/10 text-primary border border-primary/20"
                          }`}
                        >
                          {cat.label}
                        </span>
                        {a.isPinned && (
                          <span className="inline-flex items-center rounded-full bg-primary/10 text-primary border border-primary/20 px-2 py-0.5 text-[10px] font-medium">
                            置顶
                          </span>
                        )}
                        <span className="text-[10px] text-muted-foreground/60 ml-auto">
                          {formatDistanceToNow(new Date(a.createdAt), { addSuffix: true, locale: zhCN })}
                        </span>
                      </div>
                      <h3 className="font-medium text-sm truncate">{a.title}</h3>
                      <p className="text-xs text-muted-foreground mt-1 line-clamp-1">
                        {a.content.replace(/<[^>]*>/g, "").slice(0, 80)}
                      </p>
                      <div className="flex items-center gap-1.5 mt-2 text-[10px] text-muted-foreground/70">
                        <Clock className="w-3 h-3" />
                        <span>{format(new Date(a.createdAt), "MM-dd HH:mm", { locale: zhCN })}</span>
                        <span className="text-muted-foreground/40">·</span>
                        <span>{a.creator.name}</span>
                      </div>
                    </div>
                  </Link>
                );
              })
            )}
          </div>
        </div>

        {/* 右侧信息 */}
        <div className="space-y-4">
          {/* 社区统计 */}
          <div className="bg-card border border-border rounded-xl p-4">
            <h3 className="text-sm font-semibold flex items-center gap-2 mb-4">
              <BarChart3 className="w-4 h-4 text-primary" />
              <span className="gold-text">社区统计</span>
            </h3>
            <div className="space-y-3">
              <StatRow icon={Users} value={userCount} label="注册居民" />
              <StatRow icon={BarChart3} value={activeVotes.length} label="进行中投票" />
              <StatRow icon={Megaphone} value={announcementCount} label="社区公告" />
            </div>
          </div>

          {/* 进行中投票 */}
          <div className="bg-card border border-border rounded-xl p-4">
            <SectionTitle icon={BarChart3} title="进行中投票" href="/votes" linkText="全部" />
            {activeVotes.length === 0 ? (
              <div className="flex flex-col items-center justify-center py-8 text-muted-foreground">
                <BarChart3 className="w-10 h-10 text-muted-foreground/20 mb-2" />
                <p className="text-xs">暂无进行中投票</p>
              </div>
            ) : (
              <div className="space-y-2 mt-3">
                {activeVotes.map((v) => {
                  const percent =
                    userCount > 0 ? Math.min((v._count.records / userCount) * 100, 100) : 0;
                  return (
                    <Link
                      key={v.id}
                      href="/votes"
                      className="block p-3 rounded-lg border border-border/50 hover:border-primary/30 hover:bg-muted/30 transition-all"
                    >
                      <p className="text-xs font-medium truncate">{v.title}</p>
                      <div className="flex items-center gap-2 mt-1.5 text-[10px] text-muted-foreground">
                        <span className="flex items-center gap-1">
                          <Users className="w-3 h-3 text-primary" />
                          <span className="text-primary font-medium">{v._count.records}</span>人参与
                        </span>
                        <span className="text-muted-foreground/40">·</span>
                        <span className="flex items-center gap-1">
                          <Clock className="w-3 h-3" />
                          截止 {format(new Date(v.endAt), "MM-dd", { locale: zhCN })}
                        </span>
                      </div>
                      <div className="mt-2 h-1 rounded-full bg-muted overflow-hidden">
                        <div
                          className="h-full bg-gradient-to-r from-primary/60 to-primary rounded-full"
                          style={{ width: `${percent}%` }}
                        />
                      </div>
                    </Link>
                  );
                })}
              </div>
            )}
          </div>
        </div>
      </div>

      {/* 底部装饰 */}
      <div className="pt-4">
        <div className="h-px bg-gradient-to-r from-transparent via-primary/20 to-transparent" />
        <p className="text-center text-[11px] text-muted-foreground/60 mt-4">
          汤臣一品社区平台 · 让邻里生活更美好
        </p>
      </div>
    </div>
  );
}

/* ============ 组件 ============ */

function QuickLink({
  href,
  icon: Icon,
  label,
  desc,
}: {
  href: string;
  icon: React.ComponentType<{ className?: string }>;
  label: string;
  desc: string;
}) {
  return (
    <Link
      href={href}
      className="group relative bg-card border border-border rounded-2xl p-5 card-hover flex flex-col items-start gap-3 overflow-hidden"
    >
      <ArrowUpRight className="absolute top-4 right-4 w-4 h-4 text-muted-foreground/40 group-hover:text-primary transition-colors" />
      <div className="w-14 h-14 rounded-2xl bg-gradient-to-br from-primary/15 to-primary/5 border border-primary/20 flex items-center justify-center transition-all group-hover:from-primary/25 group-hover:to-primary/10">
        <Icon className="w-7 h-7 text-primary" />
      </div>
      <div>
        <p className="font-semibold text-base">{label}</p>
        <p className="text-xs text-muted-foreground mt-0.5">{desc}</p>
      </div>
    </Link>
  );
}

function SectionTitle({
  icon: Icon,
  title,
  href,
  linkText = "查看全部",
}: {
  icon: React.ComponentType<{ className?: string }>;
  title: string;
  href?: string;
  linkText?: string;
}) {
  return (
    <div className="flex items-center gap-3">
      <h2 className="text-base font-semibold flex items-center gap-2 flex-shrink-0">
        <Icon className="w-5 h-5 text-primary" />
        <span className="gold-text">{title}</span>
      </h2>
      <div className="flex-1 h-px bg-gradient-to-r from-primary/30 to-transparent" />
      {href && (
        <Link
          href={href}
          className="text-xs text-primary hover:underline flex items-center gap-1 flex-shrink-0"
        >
          {linkText} <ArrowRight className="w-3 h-3" />
        </Link>
      )}
    </div>
  );
}

function StatRow({
  icon: Icon,
  value,
  label,
}: {
  icon: React.ComponentType<{ className?: string }>;
  value: number;
  label: string;
}) {
  return (
    <div className="flex items-center gap-3">
      <div className="w-9 h-9 rounded-lg bg-gradient-to-br from-primary/10 to-transparent border border-border/50 flex items-center justify-center">
        <Icon className="w-4 h-4 text-primary" />
      </div>
      <div className="flex-1 flex items-baseline justify-between">
        <span className="text-xs text-muted-foreground">{label}</span>
        <span className="gold-text text-xl font-bold">{value}</span>
      </div>
    </div>
  );
}
