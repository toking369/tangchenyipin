"use client";

import { useState, useEffect } from "react";
import { useSession } from "next-auth/react";
import { useParams, useRouter } from "next/navigation";
import {
  CalendarDays,
  MapPin,
  Clock,
  Users,
  Loader2,
  ArrowLeft,
  CheckCircle2,
  Phone,
  DollarSign,
  Trash2,
  Sparkles,
  UserCheck,
  Pencil,
  UserMinus,
  Ban,
  Settings,
} from "lucide-react";
import toast from "react-hot-toast";
import { ActivityRecord } from "@/lib/types";

function formatDate(iso: string) {
  const d = new Date(iso);
  return d.toLocaleString("zh-CN", {
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
    weekday: "short",
    hour: "2-digit",
    minute: "2-digit",
  });
}

const STATUS_MAP: Record<string, { label: string; classes: string }> = {
  open: { label: "报名中", classes: "bg-emerald-500/10 text-emerald-500" },
  closed: { label: "已截止", classes: "bg-muted text-muted-foreground" },
  cancelled: { label: "已取消", classes: "bg-destructive/10 text-destructive" },
};

// 二次确认弹窗配置
type ConfirmVariant = "danger" | "warning" | "primary";
type ConfirmConfig = {
  title: string;
  description: React.ReactNode;
  icon: React.ReactNode;
  variant: ConfirmVariant;
  confirmText: string;
  cancelText?: string;
  action: () => Promise<void>;
};

// 弹窗变体配色（参考退出登录的视觉风格）
const VARIANT_THEMES: Record<
  ConfirmVariant,
  {
    iconBgLight: string;
    iconBgDark: string;
    iconRingLight: string;
    iconRingDark: string;
    iconText: string;
    btnBg: string;
    btnBgHover: string;
    btnBgActive: string;
    btnShadow: string;
  }
> = {
  danger: {
    iconBgLight: "bg-rose-50",
    iconBgDark: "dark:bg-rose-500/10",
    iconRingLight: "ring-rose-200/50",
    iconRingDark: "dark:ring-rose-500/20",
    iconText: "text-rose-500 dark:text-rose-400",
    btnBg: "bg-rose-500",
    btnBgHover: "hover:bg-rose-600",
    btnBgActive: "active:bg-rose-700",
    btnShadow: "shadow-rose-500/20",
  },
  warning: {
    iconBgLight: "bg-amber-50",
    iconBgDark: "dark:bg-amber-500/10",
    iconRingLight: "ring-amber-200/50",
    iconRingDark: "dark:ring-amber-500/20",
    iconText: "text-amber-500 dark:text-amber-400",
    btnBg: "bg-amber-500",
    btnBgHover: "hover:bg-amber-600",
    btnBgActive: "active:bg-amber-700",
    btnShadow: "shadow-amber-500/20",
  },
  primary: {
    iconBgLight: "bg-primary/10",
    iconBgDark: "dark:bg-primary/15",
    iconRingLight: "ring-primary/20",
    iconRingDark: "dark:ring-primary/30",
    iconText: "text-primary",
    btnBg: "bg-primary",
    btnBgHover: "hover:bg-primary/90",
    btnBgActive: "active:bg-primary/80",
    btnShadow: "shadow-primary/20",
  },
};

export default function ActivityDetailPage() {
  const { id } = useParams();
  const router = useRouter();
  const { data: session } = useSession();
  const user = session?.user as any;

  const [activity, setActivity] = useState<(ActivityRecord & { signedUp: boolean }) | null>(null);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [note, setNote] = useState("");

  // 二次确认弹窗
  const [confirmModal, setConfirmModal] = useState<ConfirmConfig | null>(null);
  const [confirming, setConfirming] = useState(false);

  function loadActivity() {
    setLoading(true);
    fetch(`/api/activities/${id}`)
      .then((r) => r.json())
      .then((data) => {
        setActivity(data.activity || null);
        setLoading(false);
      })
      .catch(() => setLoading(false));
  }

  useEffect(() => {
    if (id) loadActivity();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [id]);

  async function handleSignup() {
    setSubmitting(true);
    try {
      const res = await fetch(`/api/activities/${id}/signup`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ note: note.trim() }),
      });
      const data = await res.json();
      if (res.ok) {
        toast.success("接龙报名成功");
        setNote("");
        loadActivity();
      } else {
        toast.error(data.message || "操作失败");
      }
    } catch {
      toast.error("网络错误");
    } finally {
      setSubmitting(false);
    }
  }

  function handleCancel() {
    setConfirmModal({
      title: "取消报名",
      description: (
        <>
          取消后将不再参与此次活动接龙，
          <br />
          确认要取消吗？
        </>
      ),
      icon: <UserMinus className="w-9 h-9" />,
      variant: "danger",
      confirmText: "确认取消",
      cancelText: "继续保留",
      action: async () => {
        const res = await fetch(`/api/activities/${id}/signup`, { method: "DELETE" });
        if (res.ok) {
          toast.success("已取消报名");
          loadActivity();
        } else {
          const data = await res.json().catch(() => ({}));
          toast.error(data.message || "操作失败");
        }
      },
    });
  }

  function handleDelete() {
    setConfirmModal({
      title: "删除活动",
      description: (
        <>
          删除后此活动及所有报名记录
          <br />
          将无法恢复，请谨慎操作
        </>
      ),
      icon: <Trash2 className="w-9 h-9" />,
      variant: "danger",
      confirmText: "确认删除",
      cancelText: "再想想",
      action: async () => {
        const res = await fetch(`/api/activities/${id}`, { method: "DELETE" });
        if (res.ok) {
          toast.success("活动已删除");
          router.push("/activities");
        } else {
          const data = await res.json().catch(() => ({}));
          toast.error(data.message || "操作失败");
        }
      },
    });
  }

  function handleClose() {
    setConfirmModal({
      title: "截止报名",
      description: (
        <>
          截止后用户将无法再报名此活动，
          <br />
          确认要截止报名吗？
        </>
      ),
      icon: <Ban className="w-9 h-9" />,
      variant: "warning",
      confirmText: "确认截止",
      cancelText: "暂不截止",
      action: async () => {
        const res = await fetch(`/api/activities/${id}`, {
          method: "PATCH",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ status: "closed" }),
        });
        if (res.ok) {
          toast.success("已截止报名");
          loadActivity();
        } else {
          const data = await res.json().catch(() => ({}));
          toast.error(data.message || "操作失败");
        }
      },
    });
  }

  async function runConfirm() {
    if (!confirmModal) return;
    setConfirming(true);
    try {
      await confirmModal.action();
      setConfirmModal(null);
    } catch {
      /* swallow - 内层已 toast */
    } finally {
      setConfirming(false);
    }
  }

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <Loader2 className="w-6 h-6 text-primary animate-spin" />
      </div>
    );
  }

  if (!activity) {
    return (
      <div className="max-w-3xl mx-auto text-center py-16">
        <CalendarDays className="w-16 h-16 mx-auto text-muted-foreground/20 mb-4" />
        <p className="text-muted-foreground">活动不存在或已删除</p>
        <button
          onClick={() => router.push("/activities")}
          className="mt-4 px-4 py-2 bg-muted rounded-lg text-sm hover:bg-muted/70"
        >
          返回活动列表
        </button>
      </div>
    );
  }

  const status = STATUS_MAP[activity.status] || STATUS_MAP.open;
  const signedUpCount = activity._count?.signups ?? activity.signups?.length ?? 0;
  const max = activity.maxAttendees;
  const isFull = max != null && signedUpCount >= max;
  const isOwner = user && activity.createdBy === user.id;
  const isAdmin = user && user.role === "admin";
  const canManage = isOwner || isAdmin;
  const isOpen = activity.status === "open";
  const mySignup = activity.signups?.find((s) => s.userId === user?.id);

  return (
    <div className="max-w-3xl mx-auto space-y-4">
      {/* 返回 */}
      <button
        onClick={() => router.back()}
        className="flex items-center gap-2 text-sm text-muted-foreground hover:text-foreground transition-colors"
      >
        <ArrowLeft className="w-4 h-4" />
        返回活动列表
      </button>

      {/* 主体 */}
      <div className="bg-card border border-border rounded-2xl overflow-hidden">
        {/* 头部 */}
        <div className="px-6 pt-6 pb-4 bg-gradient-to-r from-primary/10 via-primary/5 to-transparent border-b border-border">
          <div className="flex items-center gap-2 mb-3 flex-wrap">
            <span className={`px-2.5 py-0.5 rounded-full text-xs font-medium ${status.classes}`}>
              {status.label}
            </span>
            {isFull && (
              <span className="px-2.5 py-0.5 rounded-full text-xs font-medium bg-amber-500/10 text-amber-500">
                <Users className="w-3 h-3 inline mr-0.5" /> 已满员
              </span>
            )}
            <span className="ml-auto text-[10px] text-muted-foreground/60">
              由 @{activity.creator.name} 发布
            </span>
          </div>

          <h1 className="text-2xl font-bold">{activity.title}</h1>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-x-4 gap-y-2 mt-4 text-sm">
            <div className="flex items-center gap-2 text-muted-foreground">
              <Clock className="w-4 h-4 text-primary flex-shrink-0" />
              <div>
                <p className="text-[10px] uppercase tracking-wider opacity-60">开始时间</p>
                <p className="font-medium text-foreground">{formatDate(activity.startAt)}</p>
              </div>
            </div>
            {activity.endAt && (
              <div className="flex items-center gap-2 text-muted-foreground">
                <Clock className="w-4 h-4 text-primary flex-shrink-0" />
                <div>
                  <p className="text-[10px] uppercase tracking-wider opacity-60">结束时间</p>
                  <p className="font-medium text-foreground">{formatDate(activity.endAt)}</p>
                </div>
              </div>
            )}
            {activity.location && (
              <div className="flex items-center gap-2 text-muted-foreground">
                <MapPin className="w-4 h-4 text-primary flex-shrink-0" />
                <div>
                  <p className="text-[10px] uppercase tracking-wider opacity-60">活动地点</p>
                  <p className="font-medium text-foreground">{activity.location}</p>
                </div>
              </div>
            )}
            {activity.contact && (
              <div className="flex items-center gap-2 text-muted-foreground">
                <Phone className="w-4 h-4 text-primary flex-shrink-0" />
                <div>
                  <p className="text-[10px] uppercase tracking-wider opacity-60">联系方式</p>
                  <p className="font-medium text-foreground">{activity.contact}</p>
                </div>
              </div>
            )}
            {activity.fee != null && activity.fee > 0 && (
              <div className="flex items-center gap-2 text-muted-foreground">
                <DollarSign className="w-4 h-4 text-primary flex-shrink-0" />
                <div>
                  <p className="text-[10px] uppercase tracking-wider opacity-60">费用</p>
                  <p className="font-medium text-amber-500">¥{activity.fee}</p>
                </div>
              </div>
            )}
            <div className="flex items-center gap-2 text-muted-foreground">
              <Users className="w-4 h-4 text-primary flex-shrink-0" />
              <div>
                <p className="text-[10px] uppercase tracking-wider opacity-60">
                  {max != null ? "已报名 / 名额" : "已报名"}
                </p>
                <p className="font-medium text-foreground">
                  {signedUpCount}
                  {max != null && ` / ${max}`} 人
                </p>
              </div>
            </div>
          </div>
        </div>

        {/* 活动详情 */}
        <div className="p-6">
          <h3 className="text-sm font-semibold mb-2 text-foreground">活动详情</h3>
          <p className="text-sm leading-relaxed whitespace-pre-wrap text-foreground/90">
            {activity.description}
          </p>
        </div>
      </div>

      {/* 报名接龙 */}
      <div className="bg-card border border-border rounded-2xl overflow-hidden">
        <header className="px-6 py-4 border-b border-border bg-muted/30 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <UserCheck className="w-4 h-4 text-primary" />
            <h2 className="font-semibold text-sm">接龙报名</h2>
            <span className="text-xs text-muted-foreground">({signedUpCount} 人)</span>
          </div>
          {max != null && (
            <span className="text-[11px] text-muted-foreground">
              名额 {signedUpCount}/{max}
            </span>
          )}
        </header>

        {/* 报名操作区 */}
        {isOpen && !isFull && (
          <div className="p-5 border-b border-border bg-primary/5">
            {mySignup ? (
              <div className="flex items-center justify-between gap-3 flex-wrap">
                <div className="flex items-center gap-2 text-sm text-emerald-500">
                  <CheckCircle2 className="w-4 h-4" />
                  <span>你已报名此活动</span>
                  {mySignup.note && (
                    <span className="text-xs text-muted-foreground">
                      （备注：{mySignup.note}）
                    </span>
                  )}
                </div>
                <button
                  onClick={handleCancel}
                  className="group flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-medium border border-rose-500/30 bg-rose-500/10 text-rose-500 hover:bg-rose-500/20 hover:border-rose-500/40 transition-all active:scale-[0.98]"
                >
                  <UserMinus className="w-3.5 h-3.5 transition-transform group-hover:-translate-x-0.5" />
                  取消报名
                </button>
              </div>
            ) : (
              <div className="space-y-2">
                <input
                  value={note}
                  onChange={(e) => setNote(e.target.value)}
                  placeholder="报名备注（选填，如人数、特殊需求等，≤ 100 字）"
                  maxLength={100}
                  className="w-full px-3 py-2 bg-card border border-border rounded-lg text-sm focus:outline-none focus:border-primary focus:ring-1 focus:ring-primary transition-colors"
                />
                <button
                  onClick={handleSignup}
                  disabled={submitting}
                  className="w-full flex items-center justify-center gap-2 px-4 py-2.5 bg-primary text-primary-foreground rounded-lg text-sm font-medium hover:bg-primary/90 disabled:opacity-50 transition-all"
                >
                  {submitting ? (
                    <>
                      <Loader2 className="w-4 h-4 animate-spin" />
                      报名中...
                    </>
                  ) : (
                    <>
                      <Sparkles className="w-4 h-4" />
                      立即接龙报名
                    </>
                  )}
                </button>
              </div>
            )}
          </div>
        )}

        {!isOpen && (
          <div className="px-6 py-4 bg-muted/30 text-center text-sm text-muted-foreground border-b border-border">
            活动已{activity.status === "cancelled" ? "取消" : "截止"}，不再接受新报名
          </div>
        )}

        {/* 接龙列表 */}
        <div className="p-5">
          {!activity.signups || activity.signups.length === 0 ? (
            <div className="text-center py-6 text-sm text-muted-foreground">
              <Users className="w-8 h-8 mx-auto opacity-30 mb-2" />
              暂无人报名
            </div>
          ) : (
            <div className="space-y-2">
              {activity.signups.map((s, idx) => (
                <div
                  key={s.id}
                  className="flex items-start gap-3 p-3 rounded-lg bg-muted/30 hover:bg-muted/50 transition-colors"
                >
                  <span className="w-7 h-7 rounded-full bg-primary/10 text-primary flex items-center justify-center text-xs font-bold flex-shrink-0">
                    {idx + 1}
                  </span>
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-medium">
                      {s.user.name}
                      {s.user.roomNumber && (
                        <span className="text-[10px] text-muted-foreground ml-1.5">
                          · {s.user.roomNumber}
                        </span>
                      )}
                    </p>
                    {s.note && (
                      <p className="text-xs text-muted-foreground mt-0.5">{s.note}</p>
                    )}
                  </div>
                  <span className="text-[10px] text-muted-foreground/60 flex-shrink-0">
                    {new Date(s.createdAt).toLocaleDateString("zh-CN", {
                      month: "2-digit",
                      day: "2-digit",
                    })}
                  </span>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* 创建者操作区 */}
      {canManage && (
        <div className="bg-card border border-border rounded-2xl p-4">
          <div className="flex items-center gap-2 mb-3">
            <div className="w-7 h-7 rounded-lg bg-primary/10 text-primary flex items-center justify-center">
              <Settings className="w-3.5 h-3.5" />
            </div>
            <h3 className="text-sm font-semibold text-foreground">活动管理</h3>
            <span className="text-[10px] text-muted-foreground/60 ml-auto">
              仅创建者与管理员可见
            </span>
          </div>
          <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
            {/* 编辑活动 */}
            <button
              onClick={() => router.push(`/activities/${id}/edit`)}
              className="group flex items-center justify-center gap-2 px-3 py-2.5 rounded-xl text-sm font-medium border border-primary/30 bg-primary/10 text-primary hover:bg-primary/20 hover:border-primary/40 transition-all active:scale-[0.98]"
            >
              <Pencil className="w-4 h-4 transition-transform group-hover:rotate-[-6deg]" />
              编辑活动
            </button>

            {/* 截止报名 */}
            {isOpen && (
              <button
                onClick={handleClose}
                className="group flex items-center justify-center gap-2 px-3 py-2.5 rounded-xl text-sm font-medium border border-amber-500/30 bg-amber-500/10 text-amber-500 hover:bg-amber-500/20 hover:border-amber-500/40 transition-all active:scale-[0.98]"
              >
                <Ban className="w-4 h-4 transition-transform group-hover:scale-110" />
                截止报名
              </button>
            )}

            {/* 删除活动 */}
            <button
              onClick={handleDelete}
              className={`group flex items-center justify-center gap-2 px-3 py-2.5 rounded-xl text-sm font-medium border border-rose-500/30 bg-rose-500/10 text-rose-500 hover:bg-rose-500/20 hover:border-rose-500/40 transition-all active:scale-[0.98] ${
                isOpen ? "" : "col-span-1"
              } ${isOpen ? "" : "sm:col-start-3"}`}
            >
              <Trash2 className="w-4 h-4 transition-transform group-hover:rotate-[-8deg]" />
              删除活动
            </button>
          </div>
        </div>
      )}

      {/* 二次确认弹窗（参考退出登录视觉风格） */}
      {confirmModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div
            className="absolute inset-0 bg-black/40 backdrop-blur-[2px] animate-in fade-in duration-200"
            onClick={() => !confirming && setConfirmModal(null)}
          />
          {(() => {
            const t = VARIANT_THEMES[confirmModal.variant];
            return (
              <div className="relative bg-card rounded-[2rem] shadow-[0_20px_60px_-20px_rgba(0,0,0,0.3)] ring-1 ring-border/50 w-full max-w-sm overflow-hidden z-10 animate-in fade-in zoom-in-95 duration-200">
                <div className="px-8 pt-9 pb-7 flex flex-col items-center text-center">
                  {/* 图标 */}
                  <div className="mb-5">
                    <div
                      className={`w-[72px] h-[72px] rounded-[1.75rem] ${t.iconBgLight} ${t.iconBgDark} ring-1 ${t.iconRingLight} ${t.iconRingDark} flex items-center justify-center`}
                    >
                      <div className={t.iconText}>{confirmModal.icon}</div>
                    </div>
                  </div>

                  {/* 标题 */}
                  <h2 className="text-[20px] font-bold text-foreground tracking-tight mb-2">
                    {confirmModal.title}
                  </h2>

                  {/* 描述 */}
                  <p className="text-[14px] text-muted-foreground leading-relaxed max-w-[280px]">
                    {confirmModal.description}
                  </p>

                  {/* 分割线 */}
                  <div className="w-full h-px bg-border/60 my-6" />

                  {/* 按钮 */}
                  <div className="w-full space-y-2.5">
                    <button
                      onClick={runConfirm}
                      disabled={confirming}
                      className={`w-full h-[46px] rounded-2xl ${t.btnBg} ${t.btnBgHover} ${t.btnBgActive} text-white text-[15px] font-medium transition-all duration-200 disabled:opacity-50 flex items-center justify-center gap-2 shadow-sm ${t.btnShadow}`}
                    >
                      {confirming ? (
                        <>
                          <span className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                          处理中...
                        </>
                      ) : (
                        confirmModal.confirmText
                      )}
                    </button>
                    <button
                      onClick={() => setConfirmModal(null)}
                      disabled={confirming}
                      className="w-full h-[46px] rounded-2xl bg-secondary hover:bg-secondary/80 text-foreground text-[15px] font-medium transition-all duration-200 disabled:opacity-50"
                    >
                      {confirmModal.cancelText || "取消"}
                    </button>
                  </div>
                </div>
              </div>
            );
          })()}
        </div>
      )}
    </div>
  );
}
