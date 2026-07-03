"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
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
} from "lucide-react";
import toast from "react-hot-toast";

export default function NewActivityPage() {
  const router = useRouter();
  const [submitting, setSubmitting] = useState(false);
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

  function toLocalDateTime(d: Date) {
    const pad = (n: number) => String(n).padStart(2, "0");
    return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}T${pad(
      d.getHours()
    )}:${pad(d.getMinutes())}`;
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!form.title.trim()) return toast.error("请输入活动标题");
    if (!form.description.trim()) return toast.error("请输入活动详情");
    if (!form.startAt) return toast.error("请选择开始时间");

    setSubmitting(true);
    const res = await fetch("/api/activities", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(form),
    });
    const data = await res.json();
    setSubmitting(false);
    if (data.activity) {
      toast.success("活动发布成功");
      router.push(`/activities/${data.activity.id}`);
    } else {
      toast.error(data.message || "发布失败");
    }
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
            发布活动
          </h1>
          <p className="text-sm text-muted-foreground mt-1">组织邻居一起参与</p>
        </div>
      </div>

      <div className="flex items-start gap-3 px-4 py-3 rounded-2xl border border-primary/20 bg-primary/5">
        <Lightbulb className="w-4 h-4 text-primary mt-0.5 flex-shrink-0" />
        <div className="text-xs text-muted-foreground leading-relaxed">
          发布活动后，其他邻居可以在「接龙报名」区域报名参与，并可选择填写备注（如人数、特殊要求等）。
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
              min={minStart}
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
                发布中...
              </>
            ) : (
              <>
                <Sparkles className="w-4 h-4" />
                发布活动
              </>
            )}
          </button>
          <button
            type="button"
            onClick={() => router.back()}
            className="px-6 py-3 bg-muted rounded-xl text-sm font-medium hover:bg-muted/70 transition-colors"
          >
            取消
          </button>
        </div>
      </form>
    </div>
  );
}
