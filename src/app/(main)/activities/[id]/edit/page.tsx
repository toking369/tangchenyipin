"use client";

import { useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import { useSession } from "next-auth/react";
import {
  ArrowLeft,
  CalendarDays,
  MapPin,
  Users,
  DollarSign,
  Phone,
  FileText,
  Sparkles,
  Loader2,
  Lightbulb,
  AlertCircle,
} from "lucide-react";
import toast from "react-hot-toast";

function toLocalDateTime(d: Date | string) {
  const date = typeof d === "string" ? new Date(d) : d;
  const pad = (n: number) => String(n).padStart(2, "0");
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}T${pad(
    date.getHours()
  )}:${pad(date.getMinutes())}`;
}

export default function EditActivityPage() {
  const { id } = useParams();
  const router = useRouter();
  const { data: session, status: sessionStatus } = useSession();
  const user = session?.user as any;

  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [forbidden, setForbidden] = useState<string | null>(null);

  const [form, setForm] = useState({
    title: "",
    description: "",
    startAt: "",
    endAt: "",
    location: "",
    maxAttendees: "",
    fee: "",
    contact: "",
  });

  useEffect(() => {
    if (!id) return;
    fetch(`/api/activities/${id}`)
      .then((r) => r.json())
      .then((data) => {
        if (!data.activity) {
          setForbidden(data.message || "活动不存在");
          setLoading(false);
          return;
        }
        const a = data.activity;
        // 权限：创建者或 admin
        const isOwner = a.createdBy === user?.id;
        const isAdmin = user?.role === "admin";
        if (!isOwner && !isAdmin) {
          setForbidden("只有活动发布者或管理员可以编辑此活动");
          setLoading(false);
          return;
        }
        setForm({
          title: a.title ?? "",
          description: a.description ?? "",
          startAt: toLocalDateTime(a.startAt),
          endAt: a.endAt ? toLocalDateTime(a.endAt) : "",
          location: a.location ?? "",
          maxAttendees: a.maxAttendees != null ? String(a.maxAttendees) : "",
          fee: a.fee != null ? String(a.fee) : "",
          contact: a.contact ?? "",
        });
        setLoading(false);
      })
      .catch(() => {
        setForbidden("加载活动失败");
        setLoading(false);
      });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [id, user?.id, user?.role]);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!form.title.trim()) return toast.error("请输入活动标题");
    if (!form.description.trim()) return toast.error("请输入活动详情");
    if (!form.startAt) return toast.error("请选择开始时间");

    setSubmitting(true);
    const res = await fetch(`/api/activities/${id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(form),
    });
    const data = await res.json().catch(() => ({}));
    setSubmitting(false);
    if (res.ok) {
      toast.success("活动已更新");
      router.push(`/activities/${id}`);
    } else {
      toast.error(data.message || "保存失败");
    }
  }

  if (sessionStatus === "loading" || loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <Loader2 className="w-6 h-6 text-primary animate-spin" />
      </div>
    );
  }

  if (forbidden) {
    return (
      <div className="max-w-md mx-auto text-center py-16 space-y-4">
        <AlertCircle className="w-12 h-12 mx-auto text-destructive/60" />
        <p className="text-sm text-muted-foreground">{forbidden}</p>
        <button
          onClick={() => router.push(`/activities/${id}`)}
          className="px-4 py-2 bg-muted rounded-lg text-sm hover:bg-muted/70"
        >
          返回活动详情
        </button>
      </div>
    );
  }

  const minStart = toLocalDateTime(new Date());

  return (
    <div className="max-w-2xl mx-auto space-y-4">
      <div className="flex items-center gap-3">
        <button onClick={() => router.back()} className="text-muted-foreground hover:text-foreground">
          <ArrowLeft className="w-5 h-5" />
        </button>
        <div>
          <h1 className="text-2xl font-bold gold-text flex items-center gap-2">
            <Sparkles className="w-5 h-5 text-primary" />
            编辑活动
          </h1>
          <p className="text-sm text-muted-foreground mt-1">修改活动信息后保存</p>
        </div>
      </div>

      <div className="flex items-start gap-3 px-4 py-3 rounded-2xl border border-primary/20 bg-primary/5">
        <Lightbulb className="w-4 h-4 text-primary mt-0.5 flex-shrink-0" />
        <div className="text-xs text-muted-foreground leading-relaxed">
          修改活动信息后，已报名邻居会看到最新内容。如需停止接受新报名，请使用详情页中的「截止报名」按钮。
        </div>
      </div>

      <form onSubmit={handleSubmit} className="bg-card border border-border rounded-2xl p-6 space-y-4">
        <div>
          <label className="flex items-center gap-1.5 text-xs font-medium mb-1.5">
            <Sparkles className="w-3.5 h-3.5 text-muted-foreground" />
            活动标题 <span className="text-red-400">*</span>
          </label>
          <input
            value={form.title}
            onChange={(e) => setForm({ ...form, title: e.target.value })}
            placeholder="如：周末小区羽毛球友谊赛"
            maxLength={60}
            className="w-full px-3 py-2.5 bg-muted/50 border border-border rounded-lg text-sm focus:outline-none focus:border-primary focus:ring-1 focus:ring-primary transition-colors"
          />
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <div>
            <label className="flex items-center gap-1.5 text-xs font-medium mb-1.5">
              <CalendarDays className="w-3.5 h-3.5 text-muted-foreground" />
              开始时间 <span className="text-red-400">*</span>
            </label>
            <input
              type="datetime-local"
              value={form.startAt}
              onChange={(e) => setForm({ ...form, startAt: e.target.value })}
              className="w-full px-3 py-2.5 bg-muted/50 border border-border rounded-lg text-sm focus:outline-none focus:border-primary focus:ring-1 focus:ring-primary transition-colors"
            />
          </div>
          <div>
            <label className="flex items-center gap-1.5 text-xs font-medium mb-1.5">
              <CalendarDays className="w-3.5 h-3.5 text-muted-foreground" />
              结束时间（可选）
            </label>
            <input
              type="datetime-local"
              value={form.endAt}
              min={form.startAt || minStart}
              onChange={(e) => setForm({ ...form, endAt: e.target.value })}
              className="w-full px-3 py-2.5 bg-muted/50 border border-border rounded-lg text-sm focus:outline-none focus:border-primary focus:ring-1 focus:ring-primary transition-colors"
            />
          </div>
        </div>

        <div>
          <label className="flex items-center gap-1.5 text-xs font-medium mb-1.5">
            <MapPin className="w-3.5 h-3.5 text-muted-foreground" />
            活动地点（可选）
          </label>
          <input
            value={form.location}
            onChange={(e) => setForm({ ...form, location: e.target.value })}
            placeholder="如：B1 楼 3 楼活动室 / 小区中庭"
            maxLength={100}
            className="w-full px-3 py-2.5 bg-muted/50 border border-border rounded-lg text-sm focus:outline-none focus:border-primary focus:ring-1 focus:ring-primary transition-colors"
          />
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <div>
            <label className="flex items-center gap-1.5 text-xs font-medium mb-1.5">
              <Users className="w-3.5 h-3.5 text-muted-foreground" />
              人数上限（可选）
            </label>
            <input
              type="number"
              min={1}
              value={form.maxAttendees}
              onChange={(e) => setForm({ ...form, maxAttendees: e.target.value })}
              placeholder="留空表示不限"
              className="w-full px-3 py-2.5 bg-muted/50 border border-border rounded-lg text-sm focus:outline-none focus:border-primary focus:ring-1 focus:ring-primary transition-colors"
            />
          </div>
          <div>
            <label className="flex items-center gap-1.5 text-xs font-medium mb-1.5">
              <DollarSign className="w-3.5 h-3.5 text-muted-foreground" />
              费用（可选）
            </label>
            <input
              type="number"
              min={0}
              step="0.01"
              value={form.fee}
              onChange={(e) => setForm({ ...form, fee: e.target.value })}
              placeholder="0 表示免费"
              className="w-full px-3 py-2.5 bg-muted/50 border border-border rounded-lg text-sm focus:outline-none focus:border-primary focus:ring-1 focus:ring-primary transition-colors"
            />
          </div>
        </div>

        <div>
          <label className="flex items-center gap-1.5 text-xs font-medium mb-1.5">
            <Phone className="w-3.5 h-3.5 text-muted-foreground" />
            联系方式（可选）
          </label>
          <input
            value={form.contact}
            onChange={(e) => setForm({ ...form, contact: e.target.value })}
            placeholder="微信号 / 手机号（仅报名用户可见）"
            maxLength={50}
            className="w-full px-3 py-2.5 bg-muted/50 border border-border rounded-lg text-sm focus:outline-none focus:border-primary focus:ring-1 focus:ring-primary transition-colors"
          />
        </div>

        <div>
          <label className="flex items-center gap-1.5 text-xs font-medium mb-1.5">
            <FileText className="w-3.5 h-3.5 text-muted-foreground" />
            活动详情 <span className="text-red-400">*</span>
          </label>
          <textarea
            value={form.description}
            onChange={(e) => setForm({ ...form, description: e.target.value })}
            placeholder="详细描述活动内容、注意事项、需要携带的物品等..."
            rows={6}
            maxLength={2000}
            className="w-full px-3 py-2.5 bg-muted/50 border border-border rounded-lg text-sm focus:outline-none focus:border-primary focus:ring-1 focus:ring-primary transition-colors resize-none"
          />
          <p className="text-[10px] text-muted-foreground mt-1">≤ 2000 字</p>
        </div>

        <div className="flex items-center gap-3 pt-2 border-t border-border">
          <button
            type="submit"
            disabled={submitting}
            className="flex-1 py-3 bg-primary text-primary-foreground rounded-xl text-sm font-semibold disabled:opacity-50 flex items-center justify-center gap-2 hover:bg-primary/95 transition-all"
          >
            {submitting ? (
              <>
                <Loader2 className="w-4 h-4 animate-spin" />
                保存中...
              </>
            ) : (
              <>
                <Sparkles className="w-4 h-4" />
                保存修改
              </>
            )}
          </button>
          <button
            type="button"
            onClick={() => router.push(`/activities/${id}`)}
            className="px-6 py-3 bg-muted rounded-xl text-sm font-medium hover:bg-muted/70 transition-colors"
          >
            取消
          </button>
        </div>
      </form>
    </div>
  );
}