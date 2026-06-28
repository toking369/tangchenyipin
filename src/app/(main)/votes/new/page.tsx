"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { useSession } from "next-auth/react";
import {
  ArrowLeft,
  Plus,
  Trash2,
  BarChart3,
  Loader2,
  Vote as VoteIcon,
  Tag,
  Sparkles,
  FileText,
  Lightbulb,
  ListChecks,
  CalendarClock,
  Users,
  CheckCircle2,
  Clock,
  ChevronRight,
} from "lucide-react";
import toast from "react-hot-toast";

const VOTE_TYPES = [
  { value: "single", label: "单选" },
  { value: "multiple", label: "多选" },
];

const PERMISSIONS = [
  { value: "all", label: "全体居民" },
  { value: "building", label: "仅楼栋" },
  { value: "committee", label: "仅业委会" },
];

const VOTE_TIPS = [
  "标题简洁明确，让邻居一眼看懂投票内容",
  "提供清晰的选项，避免模糊不清的描述",
  "合理设置截止时间，给邻居足够时间参与",
  "投票发起后仍可编辑，但有人参与后将无法修改",
];

function getProgressColor(i: number): string {
  const colors = [
    "bg-blue-500",
    "bg-emerald-500",
    "bg-amber-500",
    "bg-purple-500",
    "bg-rose-500",
    "bg-cyan-500",
  ];
  return colors[i % colors.length];
}

function VotePreviewCard({
  title,
  description,
  type,
  options,
}: {
  title: string;
  description: string;
  type: string;
  options: string[];
}) {
  const validOptions = options.filter((o) => o.trim());
  const typeLabel = VOTE_TYPES.find((t) => t.value === type)?.label || "";

  return (
    <div className="bg-card border border-border rounded-2xl overflow-hidden">
      {/* 头部 */}
      <div className="bg-muted/30 px-4 py-3 border-b border-border flex items-center gap-2">
        <VoteIcon className="w-4 h-4 text-muted-foreground" />
        <span className="text-sm font-medium">投票预览</span>
      </div>

      {/* 卡片头部 */}
      <div className="relative h-20 bg-gradient-to-br from-blue-500/10 via-primary/5 to-purple-500/5 flex flex-col justify-end p-3">
        <div className="absolute top-2 left-2">
          <span className="px-1.5 py-0.5 rounded text-[9px] font-semibold backdrop-blur-md bg-blue-500/80 text-white">
            进行中
          </span>
        </div>
        <h3 className="font-semibold text-[13px] leading-snug line-clamp-2 relative z-10">
          {title || "投票标题将显示在这里"}
        </h3>
      </div>

      {/* 内容 */}
      <div className="p-3 space-y-2">
        {description && (
          <p className="text-[11px] text-muted-foreground line-clamp-1 leading-relaxed">
            {description}
          </p>
        )}

        {/* 选项 */}
        <div className="space-y-1">
          {validOptions.length > 0 ? (
            validOptions.slice(0, 3).map((opt, i) => (
              <div key={i} className="flex items-center gap-2">
                <span className="text-[10px] text-muted-foreground w-16 truncate">
                  {opt}
                </span>
                <div className="flex-1 h-1 rounded-full bg-muted/80 overflow-hidden">
                  <div
                    className={`h-full rounded-full ${getProgressColor(i)}`}
                    style={{ width: `${Math.max(20 - i * 5, 5)}%` }}
                  />
                </div>
                <span className="text-[9px] text-muted-foreground w-7 text-right tabular-nums">
                  --
                </span>
              </div>
            ))
          ) : (
            <p className="text-[10px] text-muted-foreground/50 italic text-center py-2">
              选项将在填写后显示
            </p>
          )}
          {validOptions.length > 3 && (
            <p className="text-[9px] text-muted-foreground/50 pl-16">
              +{validOptions.length - 3} 个选项
            </p>
          )}
        </div>

        {/* 底部 */}
        <div className="flex items-center gap-2 pt-1.5 border-t border-border/50 text-[10px] text-muted-foreground">
          <span className="flex items-center gap-1">
            <Users className="w-2.5 h-2.5" />
            0人参与
          </span>
          <span className="flex items-center gap-1 ml-auto">
            <Clock className="w-2.5 h-2.5" />
            即将发布
          </span>
          <ChevronRight className="w-3 h-3 text-muted-foreground/50" />
        </div>
      </div>
    </div>
  );
}

export default function NewVotePage() {
  const router = useRouter();
  const { data: session } = useSession();
  const [form, setForm] = useState({
    title: "",
    description: "",
    type: "single",
    permissions: "all",
    endAt: "",
  });
  const [options, setOptions] = useState<string[]>(["", ""]);
  const [submitting, setSubmitting] = useState(false);

  const role = (session?.user as any)?.role;
  if (role !== "admin" && role !== "committee") {
    return (
      <div className="flex flex-col items-center justify-center h-60 text-muted-foreground gap-2">
        <BarChart3 className="w-12 h-12 opacity-30" />
        <p className="text-sm">无权创建投票</p>
        <button onClick={() => router.push("/votes")} className="mt-2 px-4 py-2 bg-muted rounded-lg text-sm">
          返回社区投票
        </button>
      </div>
    );
  }

  function addOption() {
    if (options.length >= 10) return toast.error("最多10个选项");
    setOptions([...options, ""]);
  }

  function removeOption(index: number) {
    if (options.length <= 2) return toast.error("至少2个选项");
    setOptions(options.filter((_, i) => i !== index));
  }

  function updateOption(index: number, value: string) {
    const newOptions = [...options];
    newOptions[index] = value;
    setOptions(newOptions);
  }

  async function handleSubmit() {
    const validOptions = options.filter((o) => o.trim());
    if (!form.title.trim()) return toast.error("请输入投票标题");
    if (validOptions.length < 2) return toast.error("至少填写2个选项");
    if (!form.endAt) return toast.error("请选择截止时间");
    if (new Date(form.endAt) <= new Date()) return toast.error("截止时间必须在未来");

    setSubmitting(true);
    const res = await fetch("/api/votes", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        title: form.title,
        description: form.description,
        options: validOptions,
        type: form.type,
        permissions: form.permissions,
        endAt: new Date(form.endAt).toISOString(),
      }),
    });
    const data = await res.json();

    if (data.vote) {
      toast.success("投票创建成功");
      router.push("/votes");
    } else {
      toast.error(data.message || "创建失败");
    }
    setSubmitting(false);
  }

  return (
    <div className="space-y-4">
      {/* 顶部导航 */}
      <div className="flex items-center justify-between">
        <button
          onClick={() => router.back()}
          className="flex items-center gap-2 text-sm text-muted-foreground hover:text-foreground transition-colors"
        >
          <ArrowLeft className="w-4 h-4" />
          返回社区投票
        </button>
      </div>

      {/* 主内容 - 双栏布局 */}
      <div className="grid grid-cols-1 lg:grid-cols-[1fr_380px] gap-6 items-start">
        {/* 左侧：表单 */}
        <div className="bg-card border border-border rounded-2xl overflow-hidden">
          {/* 表单头部 */}
          <div className="px-6 py-4 border-b border-border bg-muted/20">
            <div className="flex items-center gap-3">
              <div className="w-9 h-9 rounded-lg bg-primary/10 border border-primary/20 flex items-center justify-center">
                <VoteIcon className="w-4 h-4 text-primary" />
              </div>
              <div>
                <h2 className="font-bold text-base">发起投票</h2>
                <p className="text-xs text-muted-foreground">民主决策，共建家园</p>
              </div>
            </div>
          </div>

          <div className="p-6 space-y-5">
            {/* 标题 */}
            <div>
              <label className="flex items-center gap-1.5 text-xs font-medium text-foreground mb-2">
                <Sparkles className="w-3.5 h-3.5 text-muted-foreground" />
                投票标题 <span className="text-red-400">*</span>
              </label>
              <input
                value={form.title}
                onChange={(e) => setForm({ ...form, title: e.target.value })}
                placeholder="例如：关于小区健身房器材更新的投票"
                className="w-full px-3 py-2.5 bg-muted/50 border border-border rounded-lg text-sm placeholder:text-muted-foreground/50 focus:outline-none focus:border-primary focus:ring-1 focus:ring-primary transition-colors"
              />
            </div>

            {/* 描述 */}
            <div>
              <label className="flex items-center gap-1.5 text-xs font-medium text-foreground mb-2">
                <FileText className="w-3.5 h-3.5 text-muted-foreground" />
                描述 <span className="text-muted-foreground">（可选）</span>
              </label>
              <textarea
                value={form.description}
                onChange={(e) => setForm({ ...form, description: e.target.value })}
                placeholder="补充说明投票背景和目的"
                rows={3}
                className="w-full px-3 py-2.5 bg-muted/50 border border-border rounded-lg text-sm placeholder:text-muted-foreground/50 focus:outline-none focus:border-primary focus:ring-1 focus:ring-primary transition-colors resize-none"
              />
            </div>

            {/* 投票类型 & 参与范围 */}
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="flex items-center gap-1.5 text-xs font-medium text-foreground mb-2">
                  <Tag className="w-3.5 h-3.5 text-muted-foreground" />
                  投票类型
                </label>
                <select
                  value={form.type}
                  onChange={(e) => setForm({ ...form, type: e.target.value })}
                  className="w-full px-3 py-2.5 bg-muted/50 border border-border rounded-lg text-sm focus:outline-none focus:border-primary focus:ring-1 focus:ring-primary transition-colors"
                >
                  {VOTE_TYPES.map((t) => (
                    <option key={t.value} value={t.value}>{t.label}</option>
                  ))}
                </select>
              </div>
              <div>
                <label className="flex items-center gap-1.5 text-xs font-medium text-foreground mb-2">
                  <Users className="w-3.5 h-3.5 text-muted-foreground" />
                  参与范围
                </label>
                <select
                  value={form.permissions}
                  onChange={(e) => setForm({ ...form, permissions: e.target.value })}
                  className="w-full px-3 py-2.5 bg-muted/50 border border-border rounded-lg text-sm focus:outline-none focus:border-primary focus:ring-1 focus:ring-primary transition-colors"
                >
                  {PERMISSIONS.map((p) => (
                    <option key={p.value} value={p.value}>{p.label}</option>
                  ))}
                </select>
              </div>
            </div>

            {/* 截止时间 */}
            <div>
              <label className="flex items-center gap-1.5 text-xs font-medium text-foreground mb-2">
                <CalendarClock className="w-3.5 h-3.5 text-muted-foreground" />
                截止时间 <span className="text-red-400">*</span>
              </label>
              <input
                type="datetime-local"
                value={form.endAt}
                onChange={(e) => setForm({ ...form, endAt: e.target.value })}
                className="w-full px-3 py-2.5 bg-muted/50 border border-border rounded-lg text-sm focus:outline-none focus:border-primary focus:ring-1 focus:ring-primary transition-colors"
              />
            </div>

            {/* 选项 */}
            <div>
              <label className="flex items-center gap-1.5 text-xs font-medium text-foreground mb-3">
                <ListChecks className="w-3.5 h-3.5 text-muted-foreground" />
                选项 <span className="text-red-400">*</span>
                <span className="text-muted-foreground">（至少2个，最多10个）</span>
              </label>
              <div className="space-y-2">
                {options.map((opt, i) => (
                  <div key={i} className="flex items-center gap-2">
                    <span className="w-6 h-6 rounded-full bg-muted/50 border border-border flex items-center justify-center text-[10px] text-muted-foreground flex-shrink-0">
                      {i + 1}
                    </span>
                    <input
                      value={opt}
                      onChange={(e) => updateOption(i, e.target.value)}
                      placeholder={`选项 ${i + 1}`}
                      className="flex-1 px-3 py-2 bg-muted/50 border border-border rounded-lg text-sm placeholder:text-muted-foreground/50 focus:outline-none focus:border-primary focus:ring-1 focus:ring-primary transition-colors"
                    />
                    <button
                      type="button"
                      onClick={() => removeOption(i)}
                      className="p-1.5 text-muted-foreground hover:text-destructive transition-colors rounded-lg hover:bg-destructive/10"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                ))}
              </div>
              {options.length < 10 && (
                <button
                  type="button"
                  onClick={addOption}
                  className="mt-2 flex items-center gap-1.5 px-3 py-2 text-xs text-primary hover:bg-primary/5 rounded-lg transition-colors"
                >
                  <Plus className="w-3.5 h-3.5" /> 添加选项
                </button>
              )}
            </div>

            {/* 按钮 */}
            <div className="flex items-center gap-3 pt-2">
              <button
                onClick={handleSubmit}
                disabled={submitting}
                className="flex-1 py-3 bg-primary text-primary-foreground rounded-xl text-sm font-semibold disabled:opacity-50 flex items-center justify-center gap-2 hover:bg-primary/95 transition-all shadow-sm shadow-primary/20"
              >
                {submitting ? (
                  <>
                    <Loader2 className="w-4 h-4 animate-spin" />
                    创建中...
                  </>
                ) : (
                  <>
                    <VoteIcon className="w-4 h-4" />
                    发起投票
                  </>
                )}
              </button>
              <button
                onClick={() => router.back()}
                className="px-6 py-3 bg-muted rounded-xl text-sm font-medium hover:bg-muted/70 transition-colors"
              >
                取消
              </button>
            </div>
          </div>
        </div>

        {/* 右侧：预览 + 提示 */}
        <div className="space-y-4 lg:sticky lg:top-4">
          {/* 预览卡片 */}
          <VotePreviewCard
            title={form.title}
            description={form.description}
            type={form.type}
            options={options}
          />

          {/* 创建提示 */}
          <div className="bg-card border border-border rounded-2xl p-5">
            <div className="flex items-center gap-2 mb-4">
              <div className="w-8 h-8 rounded-lg bg-amber-100 dark:bg-amber-500/10 flex items-center justify-center">
                <Lightbulb className="w-4 h-4 text-amber-600 dark:text-amber-400" />
              </div>
              <span className="text-sm font-semibold">创建小贴士</span>
            </div>
            <div className="space-y-2.5">
              {VOTE_TIPS.map((tip, i) => (
                <div key={i} className="flex items-start gap-2.5">
                  <span className="inline-flex items-center justify-center w-5 h-5 rounded-full bg-muted text-[10px] font-medium text-muted-foreground mt-0.5 flex-shrink-0">
                    {i + 1}
                  </span>
                  <p className="text-xs text-muted-foreground leading-relaxed">{tip}</p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
