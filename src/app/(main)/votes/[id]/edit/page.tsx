"use client";

import { useState, useEffect } from "react";
import { useRouter, useParams } from "next/navigation";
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
  ListChecks,
  CalendarClock,
  Users,
  Pencil,
  Lightbulb,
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

const EDIT_TIPS = [
  "标题简洁明确，让邻居一眼看懂投票内容",
  "提供清晰的选项，避免模糊不清的描述",
  "合理设置截止时间，给邻居足够时间参与",
  "有人参与后将无法继续修改，请仔细确认",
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

export default function EditVotePage() {
  const router = useRouter();
  const params = useParams();
  const { data: session } = useSession();
  const voteId = params.id as string;

  const [form, setForm] = useState({
    title: "",
    description: "",
    type: "single",
    permissions: "all",
    endAt: "",
  });
  const [options, setOptions] = useState<string[]>(["", ""]);
  const [submitting, setSubmitting] = useState(false);
  const [loading, setLoading] = useState(true);

  const role = (session?.user as any)?.role;
  const userId = (session?.user as any)?.id;

  useEffect(() => {
    if (session) fetchVote();
  }, [session]);

  async function fetchVote() {
    try {
      const res = await fetch(`/api/votes/${voteId}`);
      if (res.ok) {
        const data = await res.json();
        const v = data.vote;

        // 权限检查
        if (v.createdBy !== userId && role !== "admin") {
          toast.error("无权编辑此投票");
          router.push("/votes");
          return;
        }

        // 已有投票记录则不允许编辑
        if ((v._count?.records || 0) > 0) {
          toast.error("已有居民参与，无法编辑");
          router.push(`/votes/${voteId}`);
          return;
        }

        let parsedOptions: string[] = [];
        try {
          parsedOptions = typeof v.options === "string" ? JSON.parse(v.options) : v.options;
        } catch {
          parsedOptions = [];
        }

        // 格式化截止时间为 datetime-local 格式
        const endDate = new Date(v.endAt);
        const localEndAt = new Date(endDate.getTime() - endDate.getTimezoneOffset() * 60000)
          .toISOString()
          .slice(0, 16);

        setForm({
          title: v.title || "",
          description: v.description || "",
          type: v.type || "single",
          permissions: v.permissions || "all",
          endAt: localEndAt,
        });
        setOptions(parsedOptions.length >= 2 ? parsedOptions : [...parsedOptions, ""]);
      } else {
        toast.error("投票不存在");
        router.push("/votes");
      }
    } catch {
      toast.error("加载失败");
    } finally {
      setLoading(false);
    }
  }

  if (!session || role !== "admin" && role !== "committee") {
    return (
      <div className="flex flex-col items-center justify-center h-60 text-muted-foreground gap-2">
        <BarChart3 className="w-12 h-12 opacity-30" />
        <p className="text-sm">无权编辑投票</p>
        <button onClick={() => router.push("/votes")} className="mt-2 px-4 py-2 bg-muted rounded-lg text-sm">
          返回社区投票
        </button>
      </div>
    );
  }

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <Loader2 className="w-6 h-6 text-primary animate-spin" />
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
    const res = await fetch(`/api/votes/${voteId}`, {
      method: "PUT",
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
      toast.success("投票修改成功");
      router.push(`/votes/${voteId}`);
    } else {
      toast.error(data.message || "修改失败");
    }
    setSubmitting(false);
  }

  return (
    <div className="space-y-4">
      {/* 顶部导航 */}
      <div className="flex items-center justify-between">
        <button
          onClick={() => router.push(`/votes/${voteId}`)}
          className="flex items-center gap-2 text-sm text-muted-foreground hover:text-foreground transition-colors"
        >
          <ArrowLeft className="w-4 h-4" />
          返回投票详情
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
                <Pencil className="w-4 h-4 text-primary" />
              </div>
              <div>
                <h2 className="font-bold text-base">编辑投票</h2>
                <p className="text-xs text-muted-foreground">修改投票信息</p>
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
                    保存中...
                  </>
                ) : (
                  <>
                    <Pencil className="w-4 h-4" />
                    保存修改
                  </>
                )}
              </button>
              <button
                onClick={() => router.push(`/votes/${voteId}`)}
                className="px-6 py-3 bg-muted rounded-xl text-sm font-medium hover:bg-muted/70 transition-colors"
              >
                取消
              </button>
            </div>
          </div>
        </div>

        {/* 右侧：提示 */}
        <div className="space-y-4 lg:sticky lg:top-4">
          {/* 创建提示 */}
          <div className="bg-card border border-border rounded-2xl p-5">
            <div className="flex items-center gap-2 mb-4">
              <div className="w-8 h-8 rounded-lg bg-amber-100 dark:bg-amber-500/10 flex items-center justify-center">
                <Lightbulb className="w-4 h-4 text-amber-600 dark:text-amber-400" />
              </div>
              <span className="text-sm font-semibold">编辑须知</span>
            </div>
            <div className="space-y-2.5">
              {EDIT_TIPS.map((tip, i) => (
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
