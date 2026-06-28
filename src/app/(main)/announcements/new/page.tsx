"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { useSession } from "next-auth/react";
import {
  Megaphone,
  Plus,
  Pin,
  ArrowLeft,
} from "lucide-react";
import toast from "react-hot-toast";

const CATEGORIES = [
  { value: "committee", label: "业委会" },
  { value: "property", label: "物业" },
  { value: "news", label: "新闻" },
  { value: "urgent", label: "紧急" },
];

export default function NewAnnouncementPage() {
  const router = useRouter();
  const { data: session } = useSession();
  const [form, setForm] = useState({
    title: "",
    content: "",
    category: "news",
    isPinned: false,
  });
  const [submitting, setSubmitting] = useState(false);

  const role = (session?.user as any)?.role;
  if (role !== "admin" && role !== "committee") {
    return (
      <div className="max-w-2xl mx-auto text-center py-16">
        <Megaphone className="w-16 h-16 mx-auto text-muted-foreground/20 mb-4" />
        <p className="text-muted-foreground">无权发布公告</p>
        <button onClick={() => router.push("/announcements")} className="mt-4 px-4 py-2 bg-muted rounded-lg text-sm">
          返回列表
        </button>
      </div>
    );
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!form.title.trim()) return toast.error("请输入标题");
    if (!form.content.trim()) return toast.error("请输入内容");

    setSubmitting(true);
    const res = await fetch("/api/announcements", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(form),
    });
    const data = await res.json();

    if (data.announcement) {
      toast.success("公告发布成功");
      router.push("/announcements");
    } else {
      toast.error(data.message || "发布失败");
    }
    setSubmitting(false);
  }

  return (
    <div className="max-w-2xl mx-auto space-y-6">
      <div className="flex items-center gap-3">
        <button onClick={() => router.back()} className="text-muted-foreground hover:text-foreground">
          <ArrowLeft className="w-5 h-5" />
        </button>
        <div>
          <h1 className="text-2xl font-bold gold-text">发布公告</h1>
          <p className="text-sm text-muted-foreground mt-1">向全体居民发布重要通知</p>
        </div>
      </div>

      <form onSubmit={handleSubmit} className="bg-card border border-border rounded-2xl p-6 space-y-5">
        {/* 标题 */}
        <div className="space-y-2">
          <label className="text-xs text-muted-foreground font-medium">标题</label>
          <input
            value={form.title}
            onChange={(e) => setForm({ ...form, title: e.target.value })}
            placeholder="请输入公告标题"
            className="w-full px-4 py-3 bg-muted/50 border border-border rounded-xl text-sm focus:outline-none focus:border-primary transition-colors"
          />
        </div>

        {/* 分类 */}
        <div className="space-y-2">
          <label className="text-xs text-muted-foreground font-medium">分类</label>
          <div className="flex flex-wrap gap-2">
            {CATEGORIES.map((c) => (
              <button
                key={c.value}
                type="button"
                onClick={() => setForm({ ...form, category: c.value })}
                className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-all ${
                  form.category === c.value
                    ? "bg-primary/10 text-primary border border-primary/20"
                    : "bg-muted text-muted-foreground border border-transparent hover:border-border"
                }`}
              >
                {c.label}
              </button>
            ))}
          </div>
        </div>

        {/* 置顶 */}
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => setForm({ ...form, isPinned: !form.isPinned })}
            className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium transition-all ${
              form.isPinned
                ? "bg-primary/10 text-primary border border-primary/20"
                : "bg-muted text-muted-foreground border border-transparent"
            }`}
          >
            <Pin className="w-3.5 h-3.5" />
            {form.isPinned ? "已置顶" : "设为置顶"}
          </button>
        </div>

        {/* 内容 */}
        <div className="space-y-2">
          <label className="text-xs text-muted-foreground font-medium">内容（支持HTML）</label>
          <textarea
            value={form.content}
            onChange={(e) => setForm({ ...form, content: e.target.value })}
            placeholder="<p>请在此输入公告内容...</p>"
            rows={10}
            className="w-full px-4 py-3 bg-muted/50 border border-border rounded-xl text-sm font-mono resize-none focus:outline-none focus:border-primary transition-colors"
          />
          <p className="text-[10px] text-muted-foreground">
            提示：使用 &lt;p&gt; 标签分段，&lt;strong&gt; 标签加粗文字
          </p>
        </div>

        {/* 按钮 */}
        <div className="flex gap-3 pt-4 border-t border-border">
          <button
            type="submit"
            disabled={submitting}
            className="flex items-center gap-2 px-5 py-2.5 bg-primary text-primary-foreground rounded-xl text-sm font-medium hover:bg-primary/90 disabled:opacity-50 transition-all"
          >
            {submitting ? "发布中..." : <><Plus className="w-4 h-4" /> 发布公告</>}
          </button>
          <button
            type="button"
            onClick={() => router.back()}
            className="px-5 py-2.5 bg-muted rounded-xl text-sm hover:bg-muted/70 transition-colors"
          >
            取消
          </button>
        </div>
      </form>
    </div>
  );
}
