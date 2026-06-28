"use client";

import { useState, useRef } from "react";
import { useRouter } from "next/navigation";
import Image from "next/image";
import {
  ArrowLeft,
  Loader2,
  ImagePlus,
  X,
  ChevronLeft,
  ChevronRight,
  ShoppingBag,
  Tag,
  FileText,
  Lightbulb,
  Sparkles,
  Eye,
  Camera,
} from "lucide-react";
import toast from "react-hot-toast";
import { MARKET_TYPES, MARKET_CATEGORIES } from "@/lib/utils";

const SELLING_TIPS = [
  "清晰的照片能让物品更快卖出",
  "如实描述物品成色建立信任",
  "合理的定价更容易成交",
  "留下联系方式方便邻里联系",
];

function PreviewCard({
  title,
  description,
  price,
  type,
  category,
  previews,
}: {
  title: string;
  description: string;
  price: string;
  type: string;
  category: string;
  previews: string[];
}) {
  const typeLabel = MARKET_TYPES.find((t) => t.value === type)?.label || "";
  const catLabel = MARKET_CATEGORIES.find((c) => c.value === category)?.label || "";

  return (
    <div className="bg-card border border-border rounded-2xl overflow-hidden">
      {/* 头部 */}
      <div className="bg-muted/30 px-4 py-3 border-b border-border flex items-center gap-2">
        <Eye className="w-4 h-4 text-muted-foreground" />
        <span className="text-sm font-medium">发布预览</span>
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
            type === "sell" ? "bg-red-100 text-red-700 dark:bg-red-500/10 dark:text-red-400" :
            type === "buy" ? "bg-blue-100 text-blue-700 dark:bg-blue-500/10 dark:text-blue-400" :
            "bg-green-100 text-green-700 dark:bg-green-500/10 dark:text-green-400"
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

        {/* 描述 */}
        <p className="text-xs text-muted-foreground line-clamp-2 leading-relaxed">
          {description || "描述内容预览..."}
        </p>

        {/* 价格 */}
        <div className="flex items-center justify-between pt-2 border-t border-border">
          {price ? (
            <span className="text-lg font-bold text-red-600 dark:text-red-400">
              ¥ {Number(price).toLocaleString()}
            </span>
          ) : (
            <span className="text-sm text-muted-foreground">待定价</span>
          )}
          <span className="text-[10px] text-muted-foreground bg-muted/50 px-2 py-1 rounded-full">
            即将发布
          </span>
        </div>
      </div>
    </div>
  );
}

export default function MarketCreatePage() {
  const router = useRouter();
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [submitting, setSubmitting] = useState(false);
  const [selectedFiles, setSelectedFiles] = useState<File[]>([]);
  const [previews, setPreviews] = useState<string[]>([]);
  const [previewIndex, setPreviewIndex] = useState<number | null>(null);
  const [form, setForm] = useState({
    type: "sell",
    category: "other",
    title: "",
    description: "",
    price: "",
    contact: "",
  });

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

      const res = await fetch("/api/market", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          ...form,
          price: form.price ? parseFloat(form.price) : null,
          images: imageUrls,
        }),
      });
      const data = await res.json();
      if (res.ok && data.item) {
        toast.success("发布成功");
        router.push("/market");
      } else {
        toast.error(data.message || "发布失败，请重试");
      }
    } catch {
      toast.error("网络错误，请重试");
    } finally {
      setSubmitting(false);
    }
  }

  const isFormEmpty = !form.title.trim() && !form.description.trim() && !form.price;

  return (
    <div className="space-y-4">
      {/* 顶部导航 */}
      <div className="flex items-center justify-between">
        <button
          onClick={() => router.back()}
          className="flex items-center gap-2 text-sm text-muted-foreground hover:text-foreground transition-colors"
        >
          <ArrowLeft className="w-4 h-4" />
          返回二手交易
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
                <ShoppingBag className="w-4 h-4 text-primary" />
              </div>
              <div>
                <h2 className="font-bold text-base">发布二手信息</h2>
                <p className="text-xs text-muted-foreground">填写物品信息，让邻里看到</p>
              </div>
            </div>
          </div>

          <div className="p-6 space-y-5">
            {/* 类型 & 分类 */}
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="flex items-center gap-1.5 text-xs font-medium text-foreground mb-2">
                  <Tag className="w-3.5 h-3.5 text-muted-foreground" />
                  类型
                </label>
                <div className="grid grid-cols-3 gap-1.5 bg-muted/40 p-1 rounded-lg">
                  {MARKET_TYPES.map((t) => (
                    <button
                      key={t.value}
                      type="button"
                      onClick={() => setForm({ ...form, type: t.value })}
                      className={`py-2 px-2 rounded-md text-xs font-medium transition-all ${
                        form.type === t.value
                          ? "bg-card shadow-sm text-foreground border border-border"
                          : "text-muted-foreground hover:text-foreground"
                      }`}
                    >
                      {t.label}
                    </button>
                  ))}
                </div>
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
                  {MARKET_CATEGORIES.map((c) => (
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
                placeholder="如：转让95新B&amp;O音响，音质完美"
                className="w-full px-3 py-2.5 bg-muted/50 border border-border rounded-lg text-sm placeholder:text-muted-foreground/50 focus:outline-none focus:border-primary focus:ring-1 focus:ring-primary transition-colors"
              />
            </div>

            {/* 描述 */}
            <div>
              <label className="flex items-center gap-1.5 text-xs font-medium text-foreground mb-2">
                <FileText className="w-3.5 h-3.5 text-muted-foreground" />
                描述
              </label>
              <textarea
                ref={(el) => {
                  if (el) {
                    el.style.height = "auto";
                    el.style.height = el.scrollHeight + "px";
                  }
                }}
                value={form.description}
                onChange={(e) => {
                  setForm({ ...form, description: e.target.value });
                  const el = e.target;
                  el.style.height = "auto";
                  el.style.height = el.scrollHeight + "px";
                }}
                placeholder="详细描述物品的品牌、成色、使用时长、购买渠道等信息..."
                rows={4}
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

            {/* 价格 & 联系方式 */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="flex items-center gap-1.5 text-xs font-medium text-foreground mb-2">
                  <Tag className="w-3.5 h-3.5 text-muted-foreground" />
                  价格（元）
                </label>
                <div className="relative">
                  <span className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground text-sm">¥</span>
                  <input
                    value={form.price}
                    onChange={(e) => setForm({ ...form, price: e.target.value })}
                    type="number"
                    placeholder="0"
                    className="w-full pl-8 pr-3 py-2.5 bg-muted/50 border border-border rounded-lg text-sm placeholder:text-muted-foreground/50 focus:outline-none focus:border-primary focus:ring-1 focus:ring-primary transition-colors"
                  />
                </div>
              </div>
              <div>
                <label className="flex items-center gap-1.5 text-xs font-medium text-foreground mb-2">
                  <Sparkles className="w-3.5 h-3.5 text-muted-foreground" />
                  联系方式
                </label>
                <input
                  value={form.contact}
                  onChange={(e) => setForm({ ...form, contact: e.target.value })}
                  placeholder="微信 / 手机号"
                  className="w-full px-3 py-2.5 bg-muted/50 border border-border rounded-lg text-sm placeholder:text-muted-foreground/50 focus:outline-none focus:border-primary focus:ring-1 focus:ring-primary transition-colors"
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
                    <ShoppingBag className="w-4 h-4" />
                    发布信息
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
            description={form.description}
            price={form.price}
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
              <span className="text-sm font-semibold">发布小贴士</span>
            </div>
            <div className="space-y-2.5">
              {SELLING_TIPS.map((tip, i) => (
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
