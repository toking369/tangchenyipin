import Link from "next/link";
import { auth } from "@/lib/auth";
import { redirect } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { format } from "date-fns";
import { zhCN } from "date-fns/locale";
import {
  Building2,
  ShoppingBag,
  Sparkles,
  StickyNote,
  MessageCircle,
  CalendarDays,
  MapPin,
  Users,
  ArrowUpRight,
  TrendingUp,
  Gift,
  BookOpen,
  Plus,
  Clock,
  Tag,
  UserPlus,
  ChevronRight,
  Activity as ActivityIcon,
} from "lucide-react";
import {
  FORUM_CATEGORIES,
  FORUM_TYPES,
  MARKET_CATEGORIES,
  MARKET_TYPES,
} from "@/lib/utils";
import CopyButton from "@/components/CopyButton";

export const dynamic = "force-dynamic";

/* ============ 工具函数 ============ */

function greeting() {
  const h = new Date().getHours();
  if (h < 5) return "夜深了";
  if (h < 11) return "早上好";
  if (h < 14) return "中午好";
  if (h < 18) return "下午好";
  if (h < 22) return "晚上好";
  return "夜深了";
}

function timeAgo(d: Date | string) {
  const date = typeof d === "string" ? new Date(d) : d;
  const diff = Date.now() - date.getTime();
  const mins = Math.floor(diff / 60000);
  if (mins < 1) return "刚刚";
  if (mins < 60) return `${mins} 分钟前`;
  const hours = Math.floor(mins / 60);
  if (hours < 24) return `${hours} 小时前`;
  const days = Math.floor(hours / 24);
  if (days < 7) return `${days} 天前`;
  return format(date, "M月d日", { locale: zhCN });
}

function fmtActDate(d: Date | string) {
  const date = typeof d === "string" ? new Date(d) : d;
  const today = new Date();
  const tomorrow = new Date(today);
  tomorrow.setDate(today.getDate() + 1);
  const sameDay = (a: Date, b: Date) =>
    a.getFullYear() === b.getFullYear() &&
    a.getMonth() === b.getMonth() &&
    a.getDate() === b.getDate();
  const time = format(date, "HH:mm");
  if (sameDay(date, today)) return `今天 ${time}`;
  if (sameDay(date, tomorrow)) return `明天 ${time}`;
  return `${format(date, "M月d日", { locale: zhCN })} ${time}`;
}

/* 头像背景 - 基于名字稳定映射 */
function avatarBg(name?: string) {
  if (!name) return "from-slate-400 to-slate-500";
  const palettes = [
    "from-amber-500 to-orange-500",
    "from-rose-500 to-pink-500",
    "from-blue-500 to-cyan-500",
    "from-emerald-500 to-teal-500",
    "from-violet-500 to-purple-500",
    "from-yellow-500 to-amber-500",
    "from-fuchsia-500 to-pink-500",
    "from-sky-500 to-blue-500",
    "from-lime-500 to-green-500",
    "from-indigo-500 to-violet-500",
  ];
  let sum = 0;
  for (let i = 0; i < name.length; i++) sum += name.charCodeAt(i);
  return palettes[sum % palettes.length];
}

function Avatar({ name }: { name?: string }) {
  const letter = name?.charAt(0)?.toUpperCase() || "?";
  return (
    <div
      className={`flex-shrink-0 w-9 h-9 rounded-full bg-gradient-to-br ${avatarBg(
        name
      )} flex items-center justify-center text-white font-semibold text-xs ring-2 ring-background`}
    >
      {letter}
    </div>
  );
}

/* ============ 分类映射 ============ */

const FORUM_CAT_COLOR: Record<string, string> = {
  feedback: "bg-violet-500/10 text-violet-600 dark:text-violet-400",
  carpool: "bg-sky-500/10 text-sky-600 dark:text-sky-400",
  daily: "bg-amber-500/10 text-amber-600 dark:text-amber-400",
  help: "bg-rose-500/10 text-rose-600 dark:text-rose-400",
  suggestion: "bg-blue-500/10 text-blue-600 dark:text-blue-400",
  activity: "bg-emerald-500/10 text-emerald-600 dark:text-emerald-400",
  food: "bg-orange-500/10 text-orange-600 dark:text-orange-400",
  pet: "bg-pink-500/10 text-pink-600 dark:text-pink-400",
  fitness: "bg-green-500/10 text-green-600 dark:text-green-400",
  kids: "bg-yellow-500/10 text-yellow-600 dark:text-yellow-400",
  home: "bg-indigo-500/10 text-indigo-600 dark:text-indigo-400",
  tech: "bg-cyan-500/10 text-cyan-600 dark:text-cyan-400",
  plant: "bg-lime-500/10 text-lime-600 dark:text-lime-400",
  other: "bg-muted text-muted-foreground",
};

function getCatLabel(
  arr: readonly { value: string; label: string }[],
  key: string
) {
  return arr.find((c) => c.value === key)?.label || key;
}

/* ============ 页面 ============ */

export default async function DashboardPage() {
  const session = await auth();
  if (!session?.user) redirect("/login");

  const user = session.user as any;
  const userId = user.id;
  const isAdmin = user.role === "admin";

  const now = new Date();
  const todayStart = new Date(
    now.getFullYear(),
    now.getMonth(),
    now.getDate()
  );

  const [
    userCount,
    newUserToday,
    forumPostCount,
    newPostsToday,
    openActivityCount,
    activeMarketCount,
    latestPosts,
    upcomingActivities,
    latestMarketItems,
    myActiveInvites,
  ] = await Promise.all([
    isAdmin
      ? prisma.user.count({ where: { status: "active" } })
      : Promise.resolve(0),
    isAdmin
      ? prisma.user.count({
          where: { status: "active", createdAt: { gte: todayStart } },
        })
      : Promise.resolve(0),
    prisma.forumPost.count(),
    prisma.forumPost.count({ where: { createdAt: { gte: todayStart } } }),
    prisma.activity.count({ where: { status: "open" } }),
    prisma.marketItem.count({ where: { status: "active" } }),
    prisma.forumPost.findMany({
      orderBy: { createdAt: "desc" },
      take: 5,
      include: {
        author: { select: { id: true, name: true } },
        _count: { select: { comments: true } },
      },
    }),
    prisma.activity.findMany({
      where: { status: "open", startAt: { gte: now } },
      orderBy: { startAt: "asc" },
      take: 3,
      include: {
        creator: { select: { id: true, name: true } },
        _count: { select: { signups: true } },
      },
    }),
    prisma.marketItem.findMany({
      where: { status: "active" },
      orderBy: { createdAt: "desc" },
      take: 4,
      include: {
        user: { select: { id: true, name: true } },
      },
    }),
    prisma.inviteCode.findMany({
      where: { generatedBy: userId, expiresAt: { gt: now } },
      orderBy: { createdAt: "desc" },
      take: 1,
    }),
  ]);

  const dateStr = format(now, "yyyy年M月d日 EEEE", { locale: zhCN });
  const greet = greeting();
  const activeInvite = myActiveInvites[0];

  return (
    <div className="space-y-6">
      {/* ============ 欢迎横幅 ============ */}
      <section className="relative overflow-hidden rounded-2xl gold-border bg-gradient-to-br from-amber-50/80 via-white to-orange-50/40 dark:from-card dark:via-card dark:to-primary/10 p-6 md:p-8">
        {/* 装饰光晕 */}
        <div className="absolute top-0 right-0 w-80 h-80 bg-amber-200/25 dark:bg-primary/10 rounded-full blur-3xl -translate-y-1/3 translate-x-1/3 pointer-events-none" />
        <div className="absolute bottom-0 left-0 w-48 h-48 bg-amber-100/20 dark:bg-primary/5 rounded-full blur-2xl translate-y-1/3 -translate-x-1/4 pointer-events-none" />

        <div className="relative z-10 flex flex-col md:flex-row md:items-center md:justify-between gap-6">
          <div className="flex items-center gap-4">
            <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-primary/30 to-primary/10 border border-primary/25 flex items-center justify-center flex-shrink-0 shadow-lg shadow-primary/5">
              <span className="text-2xl font-bold gold-text">
                {user.name?.charAt(0)?.toUpperCase() || "?"}
              </span>
            </div>
            <div>
              <p className="text-xs text-muted-foreground mb-1">{greet},</p>
              <h1 className="text-2xl md:text-3xl font-bold gold-text">
                {user.name}
              </h1>
              <div className="flex items-center gap-2 mt-1.5 text-sm text-muted-foreground">
                <span className="text-foreground/70">欢迎回到汤臣一品</span>
                {user.roomNumber && (
                  <>
                    <span className="text-primary/60">·</span>
                    <span className="inline-flex items-center gap-1 rounded-full bg-primary/10 border border-primary/20 px-2.5 py-0.5 text-[11px] text-primary font-medium">
                      <Building2 className="w-3 h-3" />
                      {user.roomNumber}
                    </span>
                  </>
                )}
              </div>
            </div>
          </div>

          <div className="flex flex-col items-end gap-2">
            <div className="rounded-xl bg-background/50 backdrop-blur-sm border border-border/50 px-4 py-2.5">
              <div className="flex items-center gap-2 text-xs text-muted-foreground">
                <Clock className="w-3 h-3 text-primary" />
                <span>{dateStr}</span>
              </div>
            </div>
            <div className="flex items-center gap-2 text-[11px] flex-wrap justify-end">
              <span className="inline-flex items-center gap-1 rounded-full bg-emerald-500/10 border border-emerald-500/20 px-2.5 py-0.5 text-emerald-600 dark:text-emerald-400 font-medium">
                <TrendingUp className="w-3 h-3" />
                今日 +{newPostsToday} 帖
              </span>
              {newUserToday > 0 && (
                <span className="inline-flex items-center gap-1 rounded-full bg-blue-500/10 border border-blue-500/20 px-2.5 py-0.5 text-blue-600 dark:text-blue-400 font-medium">
                  <UserPlus className="w-3 h-3" />
                  +{newUserToday} 新居民
                </span>
              )}
            </div>
          </div>
        </div>

        <p className="relative z-10 text-sm text-muted-foreground max-w-2xl mt-5 leading-relaxed">
          这里是汤臣一品社区平台——邻里之间,沟通无界。浏览最新动态、参与社区活动、置换闲置好物,共建温馨家园。
        </p>
      </section>

      {/* ============ 数据统计 ============ */}
      <section
        className={`grid grid-cols-2 gap-3 md:gap-4 ${
          isAdmin ? "lg:grid-cols-4" : "lg:grid-cols-3"
        }`}
      >
        {isAdmin && (
          <StatCard
            icon={Users}
            label="注册居民"
            value={userCount}
            hint={newUserToday > 0 ? `今日 +${newUserToday}` : "持续增长中"}
            color="amber"
          />
        )}
        <StatCard
          icon={MessageCircle}
          label="社区帖子"
          value={forumPostCount}
          hint={newPostsToday > 0 ? `今日 +${newPostsToday}` : "今日暂无新帖"}
          color="rose"
        />
        <StatCard
          icon={Sparkles}
          label="报名中活动"
          value={openActivityCount}
          hint="立即参与"
          color="emerald"
        />
        <StatCard
          icon={ShoppingBag}
          label="在售二手"
          value={activeMarketCount}
          hint="邻里好物"
          color="sky"
        />
      </section>

      {/* ============ 主体两栏: 贴吧 / 活动+二手 ============ */}
      <section className="grid grid-cols-1 lg:grid-cols-3 gap-4">
        {/* 左: 最新贴吧 (占 2 列) */}
        <div className="lg:col-span-2 bg-card border border-border rounded-2xl overflow-hidden">
          <div className="px-5 py-4 border-b border-border/60 flex items-center justify-between">
            <div className="flex items-center gap-2.5">
              <div className="w-9 h-9 rounded-xl bg-primary/10 border border-primary/20 flex items-center justify-center">
                <StickyNote className="w-[18px] h-[18px] text-primary" />
              </div>
              <div>
                <h2 className="text-sm font-semibold">最新动态</h2>
                <p className="text-[11px] text-muted-foreground">
                  邻居们正在讨论什么
                </p>
              </div>
            </div>
            <Link
              href="/forum"
              className="group flex items-center gap-1 text-xs text-muted-foreground hover:text-primary transition-colors"
            >
              查看全部
              <ChevronRight className="w-3.5 h-3.5 transition-transform group-hover:translate-x-0.5" />
            </Link>
          </div>

          {latestPosts.length === 0 ? (
            <div className="px-5 py-16 text-center text-muted-foreground">
              <StickyNote className="w-10 h-10 mx-auto opacity-20 mb-2" />
              <p className="text-sm">暂无帖子,做第一个发声的人</p>
            </div>
          ) : (
            <ul className="divide-y divide-border/60">
              {latestPosts.map((post) => {
                const catColor =
                  FORUM_CAT_COLOR[post.category] || FORUM_CAT_COLOR.other;
                const catLabel = getCatLabel(FORUM_CATEGORIES, post.category);
                const typeLabel = getCatLabel(FORUM_TYPES, post.type);
                return (
                  <li key={post.id}>
                    <Link
                      href={`/forum/${post.id}`}
                      className="group flex items-start gap-3 px-5 py-4 hover:bg-muted/40 transition-colors"
                    >
                      <Avatar name={post.author.name} />
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center gap-1.5 mb-1 flex-wrap">
                          <h3 className="font-medium text-sm truncate group-hover:text-primary transition-colors">
                            {post.title}
                          </h3>
                          <span
                            className={`inline-flex items-center px-1.5 py-0 rounded text-[10px] font-medium ${catColor}`}
                          >
                            {catLabel}
                          </span>
                          <span className="inline-flex items-center px-1.5 py-0 rounded text-[10px] font-medium bg-muted text-muted-foreground">
                            {typeLabel}
                          </span>
                        </div>
                        <p className="text-xs text-muted-foreground line-clamp-1.5 leading-relaxed">
                          {post.content}
                        </p>
                        <div className="flex items-center gap-3 mt-1.5 text-[11px] text-muted-foreground/80">
                          <span className="font-medium text-foreground/70">
                            @{post.author.name}
                          </span>
                          <span>{timeAgo(post.createdAt)}</span>
                          <span className="inline-flex items-center gap-0.5">
                            <MessageCircle className="w-3 h-3" />
                            {post._count.comments}
                          </span>
                        </div>
                      </div>
                    </Link>
                  </li>
                );
              })}
            </ul>
          )}
        </div>

        {/* 右: 活动 + 二手 (占 1 列) */}
        <div className="space-y-4">
          {/* 即将开始的活动 */}
          <div className="bg-card border border-border rounded-2xl overflow-hidden">
            <div className="px-5 py-4 border-b border-border/60 flex items-center justify-between">
              <div className="flex items-center gap-2.5">
                <div className="w-9 h-9 rounded-xl bg-emerald-500/10 border border-emerald-500/20 flex items-center justify-center">
                  <Sparkles className="w-[18px] h-[18px] text-emerald-500" />
                </div>
                <div>
                  <h2 className="text-sm font-semibold">活动报名</h2>
                  <p className="text-[11px] text-muted-foreground">即将开始</p>
                </div>
              </div>
              <Link
                href="/activities"
                className="group flex items-center text-xs text-muted-foreground hover:text-emerald-500 transition-colors"
              >
                <ArrowUpRight className="w-3.5 h-3.5 transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
              </Link>
            </div>

            {upcomingActivities.length === 0 ? (
              <div className="px-5 py-10 text-center text-muted-foreground">
                <CalendarDays className="w-8 h-8 mx-auto opacity-20 mb-2" />
                <p className="text-xs">暂无即将开始的活动</p>
                <Link
                  href="/activities/create"
                  className="inline-flex items-center gap-1 mt-3 text-[11px] text-primary hover:underline"
                >
                  <Plus className="w-3 h-3" /> 发起一个
                </Link>
              </div>
            ) : (
              <ul className="divide-y divide-border/60">
                {upcomingActivities.map((act) => {
                  const signedUp = act._count.signups;
                  const max = act.maxAttendees;
                  const isFull = max != null && signedUp >= max;
                  return (
                    <li key={act.id}>
                      <Link
                        href={`/activities/${act.id}`}
                        className="block px-5 py-3.5 hover:bg-emerald-500/5 transition-colors group"
                      >
                        <div className="flex items-start justify-between gap-2 mb-1">
                          <h3 className="font-medium text-[13px] line-clamp-1 group-hover:text-emerald-500 transition-colors">
                            {act.title}
                          </h3>
                          {isFull && (
                            <span className="flex-shrink-0 text-[10px] px-1.5 py-0 rounded bg-amber-500/10 text-amber-500 font-medium">
                              已满
                            </span>
                          )}
                        </div>
                        <div className="flex items-center gap-2.5 text-[11px] text-muted-foreground">
                          <span className="inline-flex items-center gap-1 text-emerald-500 font-medium">
                            <Clock className="w-3 h-3" />
                            {fmtActDate(act.startAt)}
                          </span>
                          {act.location && (
                            <span className="inline-flex items-center gap-1 truncate">
                              <MapPin className="w-3 h-3 flex-shrink-0" />
                              <span className="truncate">{act.location}</span>
                            </span>
                          )}
                        </div>
                        <div className="flex items-center gap-2 mt-1.5 text-[11px] text-muted-foreground/80">
                          <span className="inline-flex items-center gap-1">
                            <Users className="w-3 h-3" />
                            <span className="font-semibold text-foreground/80">
                              {signedUp}
                            </span>
                            {max != null && (
                              <span className="text-muted-foreground">
                                / {max}
                              </span>
                            )}
                            <span>已报名</span>
                          </span>
                          {act.fee != null && act.fee > 0 && (
                            <span className="ml-auto text-amber-500 font-semibold">
                              ¥{act.fee}
                            </span>
                          )}
                        </div>
                      </Link>
                    </li>
                  );
                })}
              </ul>
            )}
          </div>

          {/* 最新二手 */}
          <div className="bg-card border border-border rounded-2xl overflow-hidden">
            <div className="px-5 py-4 border-b border-border/60 flex items-center justify-between">
              <div className="flex items-center gap-2.5">
                <div className="w-9 h-9 rounded-xl bg-sky-500/10 border border-sky-500/20 flex items-center justify-center">
                  <ShoppingBag className="w-[18px] h-[18px] text-sky-500" />
                </div>
                <div>
                  <h2 className="text-sm font-semibold">最新二手</h2>
                  <p className="text-[11px] text-muted-foreground">邻里好物</p>
                </div>
              </div>
              <Link
                href="/market"
                className="group flex items-center text-xs text-muted-foreground hover:text-sky-500 transition-colors"
              >
                <ArrowUpRight className="w-3.5 h-3.5 transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
              </Link>
            </div>

            {latestMarketItems.length === 0 ? (
              <div className="px-5 py-10 text-center text-muted-foreground">
                <ShoppingBag className="w-8 h-8 mx-auto opacity-20 mb-2" />
                <p className="text-xs">暂无在售物品</p>
                <Link
                  href="/market/create"
                  className="inline-flex items-center gap-1 mt-3 text-[11px] text-primary hover:underline"
                >
                  <Plus className="w-3 h-3" /> 发布一件
                </Link>
              </div>
            ) : (
              <ul className="divide-y divide-border/60">
                {latestMarketItems.map((item) => {
                  const typeInfo = MARKET_TYPES.find(
                    (t) => t.value === item.type
                  );
                  const catLabel = getCatLabel(
                    MARKET_CATEGORIES,
                    item.category
                  );
                  const typeColor =
                    item.type === "sell"
                      ? "bg-emerald-500/10 text-emerald-600 dark:text-emerald-400"
                      : item.type === "buy"
                      ? "bg-blue-500/10 text-blue-600 dark:text-blue-400"
                      : "bg-primary/10 text-primary";
                  let images: string[] = [];
                  try {
                    images = item.images
                      ? typeof item.images === "string"
                        ? JSON.parse(item.images)
                        : item.images
                      : [];
                  } catch {
                    images = [];
                  }
                  const cover = images[0];
                  return (
                    <li key={item.id}>
                      <Link
                        href={`/market/${item.id}`}
                        className="flex items-center gap-3 px-5 py-3 hover:bg-sky-500/5 transition-colors group"
                      >
                        <div className="flex-shrink-0 w-14 h-14 rounded-lg bg-muted overflow-hidden border border-border/50">
                          {cover ? (
                            // eslint-disable-next-line @next/next/no-img-element
                            <img
                              src={cover}
                              alt={item.title}
                              className="w-full h-full object-cover"
                            />
                          ) : (
                            <div className="w-full h-full flex items-center justify-center">
                              <Tag className="w-5 h-5 text-muted-foreground/40" />
                            </div>
                          )}
                        </div>
                        <div className="flex-1 min-w-0">
                          <div className="flex items-center gap-1.5 mb-0.5">
                            <span
                              className={`inline-flex items-center px-1.5 py-0 rounded text-[10px] font-medium ${typeColor}`}
                            >
                              {typeInfo?.label || item.type}
                            </span>
                            <span className="text-[10px] text-muted-foreground">
                              {catLabel}
                            </span>
                          </div>
                          <h3 className="font-medium text-[13px] truncate group-hover:text-sky-500 transition-colors">
                            {item.title}
                          </h3>
                          <div className="flex items-center justify-between mt-0.5">
                            <span className="text-[11px] text-muted-foreground/80 truncate">
                              @{item.user.name}
                            </span>
                            {item.price != null && (
                              <span className="text-[12px] font-bold text-primary flex-shrink-0">
                                ¥{item.price.toLocaleString()}
                              </span>
                            )}
                          </div>
                        </div>
                      </Link>
                    </li>
                  );
                })}
              </ul>
            )}
          </div>
        </div>
      </section>

      {/* ============ 快捷入口 ============ */}
      <section>
        <div className="flex items-center gap-2 mb-3 px-1">
          <ActivityIcon className="w-4 h-4 text-primary" />
          <h2 className="text-sm font-semibold">快速开始</h2>
        </div>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
          <QuickLink
            href="/forum"
            icon={StickyNote}
            label="社区贴吧"
            desc="邻里畅聊"
            color="amber"
            stat={`${forumPostCount} 帖`}
          />
          <QuickLink
            href="/market"
            icon={ShoppingBag}
            label="二手交易"
            desc="买卖置换"
            color="sky"
            stat={`${activeMarketCount} 件`}
          />
          <QuickLink
            href="/activities"
            icon={Sparkles}
            label="小区活动"
            desc="接龙报名"
            color="emerald"
            stat={`${openActivityCount} 进行中`}
          />
          <QuickLink
            href="/profile"
            icon={Users}
            label="个人中心"
            desc="邀请码 / 设置"
            color="violet"
            stat={isAdmin ? `${userCount} 居民` : "邀请好友"}
          />
        </div>
      </section>

      {/* ============ 底部两栏: 邀请码 + 文档入口 ============ */}
      <section className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {/* 我的邀请码 */}
        <div className="bg-card border border-border rounded-2xl p-5 relative overflow-hidden">
          <div className="absolute top-0 right-0 w-32 h-32 bg-primary/5 rounded-full blur-2xl pointer-events-none" />
          <div className="relative z-10">
            <div className="flex items-center gap-2.5 mb-3">
              <div className="w-9 h-9 rounded-xl bg-primary/10 border border-primary/20 flex items-center justify-center">
                <Gift className="w-[18px] h-[18px] text-primary" />
              </div>
              <div className="flex-1">
                <h2 className="text-sm font-semibold">邀请邻居加入</h2>
                <p className="text-[11px] text-muted-foreground">
                  每位居民最多可注册 2 个账号
                </p>
              </div>
            </div>

            {activeInvite ? (
              <div className="rounded-xl border border-primary/20 bg-gradient-to-br from-primary/5 to-primary/10 p-4">
                <div className="flex items-center justify-between gap-2 mb-2">
                  <span className="text-[10px] text-muted-foreground font-medium uppercase tracking-wider">
                    我的有效邀请码
                  </span>
                  <CopyButton text={activeInvite.code} />
                </div>
                <div className="font-mono text-xl font-bold gold-text tracking-[0.25em] text-center py-2">
                  {activeInvite.code}
                </div>
                <div className="flex items-center justify-between text-[10px] text-muted-foreground">
                  <span>类型: {activeInvite.type}</span>
                  <span>
                    有效期至{" "}
                    {format(new Date(activeInvite.expiresAt), "M月d日 HH:mm")}
                  </span>
                </div>
              </div>
            ) : (
              <div className="rounded-xl border border-dashed border-border bg-muted/30 p-4 text-center">
                <p className="text-xs text-muted-foreground mb-2">
                  暂无可用邀请码
                </p>
                <Link
                  href="/profile"
                  className="inline-flex items-center gap-1 text-xs text-primary font-medium hover:underline"
                >
                  去生成
                  <ChevronRight className="w-3 h-3" />
                </Link>
              </div>
            )}

            <Link
              href="/profile"
              className="flex items-center justify-center gap-1 mt-3 text-[11px] text-muted-foreground hover:text-primary transition-colors"
            >
              查看所有邀请码与二维码
              <ChevronRight className="w-3 h-3" />
            </Link>
          </div>
        </div>

        {/* 文档 / 公告 */}
        <div className="bg-card border border-border rounded-2xl p-5 relative overflow-hidden">
          <div className="absolute top-0 right-0 w-32 h-32 bg-emerald-500/5 rounded-full blur-2xl pointer-events-none" />
          <div className="relative z-10">
            <div className="flex items-center gap-2.5 mb-3">
              <div className="w-9 h-9 rounded-xl bg-emerald-500/10 border border-emerald-500/20 flex items-center justify-center">
                <BookOpen className="w-[18px] h-[18px] text-emerald-500" />
              </div>
              <div className="flex-1">
                <h2 className="text-sm font-semibold">社区使用文档</h2>
                <p className="text-[11px] text-muted-foreground">
                  了解各模块功能与玩法
                </p>
              </div>
            </div>

            <div className="space-y-2">
              <DocLink
                href="/docs"
                title="使用文档"
                desc="平台功能与规则说明"
              />
              <DocLink
                href="/forum"
                title="社区贴吧"
                desc="发起讨论、分享生活、邻里互助"
              />
              <DocLink
                href="/market"
                title="二手交易"
                desc="邻里间闲置物品的买卖置换"
              />
              <DocLink
                href="/activities"
                title="小区活动"
                desc="组织活动、报名接龙"
              />
            </div>
          </div>
        </div>
      </section>

      {/* ============ 装饰底栏 ============ */}
      <div className="pt-2">
        <div className="h-px bg-gradient-to-r from-transparent via-primary/20 to-transparent" />
        <p className="text-center text-[11px] text-muted-foreground/60 mt-4">
          汤臣一品社区平台 · 让邻里生活更美好
        </p>
      </div>
    </div>
  );
}

/* ============ 子组件 ============ */

function StatCard({
  icon: Icon,
  label,
  value,
  hint,
  color,
}: {
  icon: React.ComponentType<{ className?: string }>;
  label: string;
  value: number;
  hint: string;
  color: "amber" | "rose" | "emerald" | "sky";
}) {
  const colorMap: Record<string, { bg: string; text: string; icon: string }> =
    {
      amber: {
        bg: "bg-amber-500/10 border-amber-500/20",
        text: "text-amber-600 dark:text-amber-400",
        icon: "text-amber-500",
      },
      rose: {
        bg: "bg-rose-500/10 border-rose-500/20",
        text: "text-rose-600 dark:text-rose-400",
        icon: "text-rose-500",
      },
      emerald: {
        bg: "bg-emerald-500/10 border-emerald-500/20",
        text: "text-emerald-600 dark:text-emerald-400",
        icon: "text-emerald-500",
      },
      sky: {
        bg: "bg-sky-500/10 border-sky-500/20",
        text: "text-sky-600 dark:text-sky-400",
        icon: "text-sky-500",
      },
    };
  const c = colorMap[color];
  return (
    <div className="bg-card border border-border rounded-xl p-4 card-hover">
      <div className="flex items-start justify-between mb-3">
        <div
          className={`w-10 h-10 rounded-xl ${c.bg} border flex items-center justify-center`}
        >
          <Icon className={`w-5 h-5 ${c.icon}`} />
        </div>
      </div>
      <div className="flex items-baseline gap-1.5">
        <span className="text-2xl md:text-3xl font-bold tracking-tight">
          {value}
        </span>
        <span className={`text-xs ${c.text} font-medium`}>{label}</span>
      </div>
      <p className="text-[11px] text-muted-foreground mt-1">{hint}</p>
    </div>
  );
}

function QuickLink({
  href,
  icon: Icon,
  label,
  desc,
  color,
  stat,
}: {
  href: string;
  icon: React.ComponentType<{ className?: string }>;
  label: string;
  desc: string;
  color: "amber" | "sky" | "emerald" | "violet";
  stat: string;
}) {
  const colorMap: Record<
    string,
    { bg: string; hover: string; text: string }
  > = {
    amber: {
      bg: "from-amber-500/15 to-amber-500/5 border-amber-500/20",
      hover: "group-hover:from-amber-500/25 group-hover:to-amber-500/10",
      text: "text-amber-500",
    },
    sky: {
      bg: "from-sky-500/15 to-sky-500/5 border-sky-500/20",
      hover: "group-hover:from-sky-500/25 group-hover:to-sky-500/10",
      text: "text-sky-500",
    },
    emerald: {
      bg: "from-emerald-500/15 to-emerald-500/5 border-emerald-500/20",
      hover: "group-hover:from-emerald-500/25 group-hover:to-emerald-500/10",
      text: "text-emerald-500",
    },
    violet: {
      bg: "from-violet-500/15 to-violet-500/5 border-violet-500/20",
      hover: "group-hover:from-violet-500/25 group-hover:to-violet-500/10",
      text: "text-violet-500",
    },
  };
  const c = colorMap[color];
  return (
    <Link
      href={href}
      className="group relative bg-card border border-border rounded-2xl p-4 card-hover overflow-hidden"
    >
      <div
        className={`w-11 h-11 rounded-xl bg-gradient-to-br ${c.bg} border flex items-center justify-center transition-all ${c.hover}`}
      >
        <Icon className={`w-5 h-5 ${c.text}`} />
      </div>
      <div className="mt-3">
        <p className="font-semibold text-sm">{label}</p>
        <p className="text-[11px] text-muted-foreground mt-0.5">{desc}</p>
      </div>
      <div className="mt-3 pt-3 border-t border-border/60 flex items-center justify-between">
        <span className="text-[11px] text-muted-foreground">{stat}</span>
        <ArrowUpRight className="w-3.5 h-3.5 text-muted-foreground/50 transition-all group-hover:text-primary group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
      </div>
    </Link>
  );
}

function DocLink({
  href,
  title,
  desc,
}: {
  href: string;
  title: string;
  desc: string;
}) {
  return (
    <Link
      href={href}
      className="group flex items-center gap-3 px-3 py-2.5 rounded-xl border border-border/50 bg-background/40 hover:bg-emerald-500/5 hover:border-emerald-500/30 transition-all"
    >
      <div className="flex-1 min-w-0">
        <p className="text-sm font-medium group-hover:text-emerald-500 transition-colors truncate">
          {title}
        </p>
        <p className="text-[11px] text-muted-foreground truncate">{desc}</p>
      </div>
      <ChevronRight className="w-4 h-4 text-muted-foreground/50 transition-all group-hover:text-emerald-500 group-hover:translate-x-0.5 flex-shrink-0" />
    </Link>
  );
}