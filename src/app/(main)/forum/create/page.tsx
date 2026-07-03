"use client";

import { useState, useRef, useEffect } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import Image from "next/image";
import {
  ArrowLeft,
  Loader2,
  ImagePlus,
  X,
  ChevronLeft,
  ChevronRight,
  MessageSquare,
  Tag,
  FileText,
  Lightbulb,
  Sparkles,
  Eye,
  Camera,
} from "lucide-react";
import toast from "react-hot-toast";
import { FORUM_TYPES, FORUM_CATEGORIES } from "@/lib/utils";

const POSTING_TIPS = [
  "清晰、具体的标题更容易获得回复",
  "详细描述问题或想法，方便邻居理解",
  "配图可以让帖子更生动有趣",
  "友善交流，尊重邻里",
];

function PreviewCard({
  title,
  content,
  type,
  category,
  previews,
}: {
  title: string;
  content: string;
  type: string;
  category: string;
  previews: string[];
}) {
  const typeLabel = FORUM_TYPES.find((t) => t.value === type)?.label || "";
  const catLabel = FORUM_CATEGORIES.find((c) => c.value === category)?.label || "";

  return (
    <div className="bg-card border border-border rounded-2xl overflow-hidden">
      {/* 头部 */}
      <div className="bg-muted/30 px-4 py-3 border-b border-border flex items-center gap-2">
        <Eye className="w-4 h-4 text-muted-foreground" />
        <span className="text-sm font-medium">帖子预览</span>
      </div>

      {/* 图片区 */}
      <div className="aspect-[4/3] bg-muted/20 relative">
        {previews.length > 0 ? (
          <Image
            src={previews[0]}
            alt="封面预览"
            fill
            className="object-cover"
            unoptimized
          />
        ) : (
          <div className="absolute inset-0 flex flex-col items-center justify-center text-muted-foreground gap-2">
            <Camera className="w-10 h-10 opacity-30" />
            <span className="text-xs">上传图片后预览</span>
          </div>
        )}
        {previews.length > 1 && (
          <div className="absolute bottom-3 right-3 bg-black/60 text-white text-xs px-2 py-1 rounded-full">
            {previews.length} 张图片
          </div>
        )}
      </div>

      {/* 信息区 */}
      <div className="p-4 space-y-3">
        {/* 标签 */}
        <div className="flex items-center gap-2 flex-wrap">
          <span className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-md text-[10px] font-medium ${
            type === "discussion" ? "bg-blue-100 text-blue-700 dark:bg-blue-500/10 dark:text-blue-400" :
            type === "help" ? "bg-amber-100 text-amber-700 dark:bg-amber-500/10 dark:text-amber-400" :
            type === "share" ? "bg-green-100 text-green-700 dark:bg-green-500/10 dark:text-green-400" :
            type === "activity" ? "bg-purple-100 text-purple-700 dark:bg-purple-500/10 dark:text-purple-400" :
            "bg-rose-100 text-rose-700 dark:bg-rose-500/10 dark:text-rose-400"
          }`}>
            <Tag className="w-2.5 h-2.5" />
            {typeLabel}
          </span>
          <span className="text-[10px] text-muted-foreground bg-muted/50 px-2 py-0.5 rounded-md">
            {catLabel}
          </span>
        </div>

        {/* 标题 */}
        <h3 className="font-semibold text-sm leading-snug line-clamp-2">
          {title || "标题将显示在这里"}
        </h3>

        {/* 内容 */}
        <p className="text-xs text-muted-foreground line-clamp-3 leading-relaxed">
          {content || "帖子内容预览..."}
        </p>

        {/* 底部 */}
        <div className="flex items-center justify-between pt-2 border-t border-border">
          <span className="text-[10px] text-muted-foreground">匿名邻居</span>
          <span className="text-[10px] text-muted-foreground bg-muted/50 px-2 py-1 rounded-full">
            即将发布
          </span>
        </div>
      </div>
    </div>
  );
}

export default function ForumCreatePage() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [submitting, setSubmitting] = useState(false);
  const [selectedFiles, setSelectedFiles] = useState<File[]>([]);
  const [previews, setPreviews] = useState<string[]>([]);
  const [previewIndex, setPreviewIndex] = useState<number | null>(null);

  // 从 URL 参数预填 type/category（点击首页"提建议"横幅时携带）
  const urlType = searchParams.get("type");
  const urlCategory = searchParams.get("category");
  const isSuggestionMode = urlType === "suggestion" || urlCategory === "feedback";

  const [form, setForm] = useState({
    type: urlType ?? "discussion",
    category: urlCategory ?? "daily",
    title: "",
    content: "",
  });

  // 若 URL 参数在客户端 hydration 后到达，同步到 form
  useEffect(() => {
    if (urlType && urlType !== form.type) {
      setForm((f) => ({ ...f, type: urlType }));
    }
    if (urlCategory && urlCategory !== form.category) {
      setForm((f) => ({ ...f, category: urlCategory }));
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [urlType, urlCategory]);

  function handleFileSelect(e: React.ChangeEvent<HTMLInputElement>) {
    const files = Array.from(e.target.files || []);
    const remaining = 9 - selectedFiles.length;
    const toAdd = files.slice(0, remaining);
    if (files.length > remaining) toast.error(`最多9张图片，还能添加${remaining}张`);
    const newPreviews = toAdd.map((f) => URL.createObjectURL(f));
    setSelectedFiles((prev) => [...prev, ...toAdd]);
    setPreviews((prev) => [...prev, ...newPreviews]);
    if (fileInputRef.current) fileInputRef.current.value = "";
  }

  function removeFile(index: number) {
    URL.revokeObjectURL(previews[index]);
    setSelectedFiles((prev) => prev.filter((_, i) => i !== index));
    setPreviews((prev) => prev.filter((_, i) => i !== index));
  }

  async function handleSubmit() {
    if (!form.title.trim()) return toast.error("请输入标题");
    if (!form.content.trim()) return toast.error("请输入内容");
    setSubmitting(true);
    try {
      let imageUrls: string[] = [];
      if (selectedFiles.length > 0) {
        const fd = new FormData();
        selectedFiles.forEach((f) => fd.append("files", f));
        const uploadRes = await fetch("/api/upload", { method: "POST", body: fd });
        const uploadData = await uploadRes.json();
        if (!uploadRes.ok) {
          toast.error(uploadData.message || "图片上传失败");
          setSubmitting(false);
          return;
        }
        imageUrls = uploadData.urls;
      }

      const res = await fetch("/api/forum/posts", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          title: form.title,
          content: form.content,
          type: form.type,
          category: form.category,
          images: imageUrls,
        }),
      });
      const data = await res.json();
      if (res.ok && data.post) {
        toast.success("发布成功");
        router.push("/forum");
      } else {
        toast.error(data.message || "发布失败，请重试");
      }
    } catch {
      toast.error("网络错误，请重试");
    } finally {
      setSubmitting(false);
    }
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
          返回社区贴吧
        </button>
      </div>

      {/* 提建议模式提示条 */}
      {isSuggestionMode && (
        <div className="flex items-start gap-3 px-4 py-3 rounded-2xl border border-primary/30 bg-primary/5">
          <div className="w-8 h-8 rounded-lg bg-primary/15 border border-primary/25 flex items-center justify-center flex-shrink-0">
            <Lightbulb className="w-4 h-4 text-primary" />
          </div>
          <div className="flex-1 min-w-0">
            <p className="font-semibold text-sm">提建议 / 提需求模式</p>
            <p className="text-xs text-muted-foreground mt-0.5">
              您的建议会被认真阅读并用于持续优化社区平台。请尽量描述具体场景与期望效果，便于改进落地。
            </p>
          </div>
        </div>
      )}

      {/* 主内容 - 双栏布局 */}
      <div className="grid grid-cols-1 lg:grid-cols-[1fr_380px] gap-6 items-start">
        {/* 左侧：表单 */}
        <div className="bg-card border border-border rounded-2xl overflow-hidden">
          {/* 表单头部 */}
          <div className="px-6 py-4 border-b border-border bg-muted/20">
            <div className="flex items-center gap-3">
              <div className="w-9 h-9 rounded-lg bg-primary/10 border border-primary/20 flex items-center justify-center">
                <MessageSquare className="w-4 h-4 text-primary" />
              </div>
              <div>
                <h2 className="font-bold text-base">发布帖子</h2>
                <p className="text-xs text-muted-foreground">分享生活，邻里交流</p>
              </div>
            </div>
          </div>

          <div className="p-6 space-y-5">
            {/* 帖子类型 & 分类 */}
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="flex items-center gap-1.5 text-xs font-medium text-foreground mb-2">
                  <Tag className="w-3.5 h-3.5 text-muted-foreground" />
                  类型
                </label>
                <select
                  value={form.type}
                  onChange={(e) => setForm({ ...form, type: e.target.value })}
                  className="w-full px-3 py-2.5 bg-muted/50 border border-border rounded-lg text-sm focus:outline-none focus:border-primary focus:ring-1 focus:ring-primary transition-colors"
                >
                  {FORUM_TYPES.map((t) => (
                    <option key={t.value} value={t.value}>{t.label}</option>
                  ))}
                </select>
              </div>
              <div>
                <label className="flex items-center gap-1.5 text-xs font-medium text-foreground mb-2">
                  <FileText className="w-3.5 h-3.5 text-muted-foreground" />
                  分类
                </label>
                <select
                  value={form.category}
                  onChange={(e) => setForm({ ...form, category: e.target.value })}
                  className="w-full px-3 py-2.5 bg-muted/50 border border-border rounded-lg text-sm focus:outline-none focus:border-primary focus:ring-1 focus:ring-primary transition-colors"
                >
                  {FORUM_CATEGORIES.map((c) => (
                    <option key={c.value} value={c.value}>{c.label}</option>
                  ))}
                </select>
              </div>
            </div>

            {/* 标题 */}
            <div>
              <label className="flex items-center gap-1.5 text-xs font-medium text-foreground mb-2">
                <Sparkles className="w-3.5 h-3.5 text-muted-foreground" />
                标题 <span className="text-red-400">*</span>
              </label>
              <input
                value={form.title}
                onChange={(e) => setForm({ ...form, title: e.target.value })}
                placeholder={
                  isSuggestionMode
                    ? "如：希望增加某个功能 / 建议优化某处交互"
                    : "如：有邻居会修抽油烟机吗？"
                }
                className="w-full px-3 py-2.5 bg-muted/50 border border-border rounded-lg text-sm placeholder:text-muted-foreground/50 focus:outline-none focus:border-primary focus:ring-1 focus:ring-primary transition-colors"
              />
            </div>

            {/* 内容 */}
            <div>
              <label className="flex items-center gap-1.5 text-xs font-medium text-foreground mb-2">
                <FileText className="w-3.5 h-3.5 text-muted-foreground" />
                内容 <span className="text-red-400">*</span>
              </label>
              <textarea
                ref={(el) => {
                  if (el) {
                    el.style.height = "auto";
                    el.style.height = el.scrollHeight + "px";
                  }
                }}
                value={form.content}
                onChange={(e) => {
                  setForm({ ...form, content: e.target.value });
                  const el = e.target;
                  el.style.height = "auto";
                  el.style.height = el.scrollHeight + "px";
                }}
                placeholder={
                  isSuggestionMode
                    ? "请描述：当前遇到的问题 / 期望的行为 / 建议的改进方案 ..."
                    : "详细描述你想分享或求助的内容..."
                }
                rows={6}
                className="w-full px-3 py-2.5 bg-muted/50 border border-border rounded-lg text-sm placeholder:text-muted-foreground/50 focus:outline-none focus:border-primary focus:ring-1 focus:ring-primary transition-colors resize-none overflow-hidden"
              />
            </div>

            {/* 图片上传 */}
            <div>
              <label className="flex items-center gap-1.5 text-xs font-medium text-foreground mb-2">
                <Camera className="w-3.5 h-3.5 text-muted-foreground" />
                图片 <span className="text-muted-foreground">（最多9张，第一张为封面）</span>
              </label>
              <div className="flex flex-wrap gap-2">
                {previews.map((src, i) => (
                  <div
                    key={i}
                    className="relative w-24 h-24 rounded-xl overflow-hidden bg-muted border border-border group cursor-pointer ring-1 ring-border/50"
                    onClick={() => setPreviewIndex(i)}
                  >
                    <Image src={src} alt={`预览 ${i + 1}`} fill className="object-cover" sizes="96px" unoptimized />
                    {i === 0 && (
                      <span className="absolute top-1.5 left-1.5 bg-primary text-primary-foreground text-[10px] px-1.5 py-0.5 rounded-md font-medium">
                        封面
                      </span>
                    )}
                    <button
                      type="button"
                      onClick={(e) => { e.stopPropagation(); removeFile(i); }}
                      className="absolute top-1 right-1 w-5 h-5 bg-black/60 rounded-full flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity"
                    >
                      <X className="w-3 h-3 text-white" />
                    </button>
                  </div>
                ))}
                {selectedFiles.length < 9 && (
                  <button
                    type="button"
                    onClick={() => fileInputRef.current?.click()}
                    className="w-24 h-24 rounded-xl border-2 border-dashed border-border hover:border-primary/40 flex flex-col items-center justify-center gap-1 text-muted-foreground hover:text-primary transition-all hover:bg-primary/[0.02]"
                  >
                    <ImagePlus className="w-6 h-6" />
                    <span className="text-[10px]">{selectedFiles.length}/9</span>
                  </button>
                )}
                <input
                  ref={fileInputRef}
                  type="file"
                  accept="image/*"
                  multiple
                  onChange={handleFileSelect}
                  className="hidden"
                />
              </div>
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
                    发布中...
                  </>
                ) : (
                  <>
                    <MessageSquare className="w-4 h-4" />
                    发布帖子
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
          <PreviewCard
            title={form.title}
            content={form.content}
            type={form.type}
            category={form.category}
            previews={previews}
          />

          {/* 发布提示 */}
          <div className="bg-card border border-border rounded-2xl p-5">
            <div className="flex items-center gap-2 mb-4">
              <div className="w-8 h-8 rounded-lg bg-amber-100 dark:bg-amber-500/10 flex items-center justify-center">
                <Lightbulb className="w-4 h-4 text-amber-600 dark:text-amber-400" />
              </div>
              <span className="text-sm font-semibold">发帖小贴士</span>
            </div>
            <div className="space-y-2.5">
              {POSTING_TIPS.map((tip, i) => (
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

      {/* 图片预览灯箱 */}
      {previewIndex !== null && (
        <div
          className="fixed inset-0 z-50 bg-black/80 flex items-center justify-center"
          onClick={() => setPreviewIndex(null)}
        >
          <button
            className="absolute top-4 right-4 w-10 h-10 bg-black/50 rounded-full flex items-center justify-center text-white hover:bg-black/70 transition-colors"
            onClick={() => setPreviewIndex(null)}
          >
            <X className="w-5 h-5" />
          </button>
          {previews.length > 1 && (
            <>
              <button
                className="absolute left-4 top-1/2 -translate-y-1/2 w-10 h-10 bg-black/50 rounded-full flex items-center justify-center text-white hover:bg-black/70 transition-colors"
                onClick={(e) => { e.stopPropagation(); setPreviewIndex((previewIndex - 1 + previews.length) % previews.length); }}
              >
                <ChevronLeft className="w-5 h-5" />
              </button>
              <button
                className="absolute right-4 top-1/2 -translate-y-1/2 w-10 h-10 bg-black/50 rounded-full flex items-center justify-center text-white hover:bg-black/70 transition-colors"
                onClick={(e) => { e.stopPropagation(); setPreviewIndex((previewIndex + 1) % previews.length); }}
              >
                <ChevronRight className="w-5 h-5" />
              </button>
            </>
          )}
          <div className="relative w-full max-w-3xl max-h-[80vh] aspect-[4/3] mx-4" onClick={(e) => e.stopPropagation()}>
            <Image
              src={previews[previewIndex]}
              alt={`预览 ${previewIndex + 1}`}
              fill
              className="object-contain"
              sizes="(max-width: 1024px) 100vw, 768px"
              unoptimized
            />
          </div>
          <div className="absolute bottom-6 text-white text-sm">
            {previewIndex + 1} / {previews.length}
          </div>
        </div>
      )}
    </div>
  );
}
