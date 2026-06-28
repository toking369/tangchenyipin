"use client";

import { useState, useEffect, useRef } from "react";
import { useParams, useRouter } from "next/navigation";
import { useSession } from "next-auth/react";
import Image from "next/image";
import {
  ArrowLeft,
  Clock,
  User,
  MapPin,
  Phone,
  Tag,
  ShoppingBag,
  ShoppingCart,
  RefreshCw,
  Loader2,
  Ban,
  CheckCircle2,
  X,
  ChevronLeft,
  ChevronRight,
  Edit3,
  ImagePlus,
  ArrowUpCircle,
  ArrowDownCircle,
  Trash2,
} from "lucide-react";
import toast from "react-hot-toast";
import { MarketItemRecord } from "@/lib/types";
import { MARKET_TYPES, MARKET_CATEGORIES } from "@/lib/utils";

function parseImages(raw: any): string[] {
  if (Array.isArray(raw)) return raw;
  if (typeof raw === "string") {
    try { return JSON.parse(raw); } catch { return []; }
  }
  return [];
}

export default function MarketDetailPage() {
  const { id } = useParams();
  const router = useRouter();
  const { data: session } = useSession();
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [item, setItem] = useState<MarketItemRecord | null>(null);
  const [loading, setLoading] = useState(true);
  const [lightboxIndex, setLightboxIndex] = useState<number | null>(null);
  const [editing, setEditing] = useState(false);
  const [saving, setSaving] = useState(false);
  const [deleting, setDeleting] = useState(false);

  // 确认弹窗状态
  const [confirmModal, setConfirmModal] = useState<{
    title: string;
    description: string;
    action: () => Promise<void>;
    icon: React.ReactNode;
    variant: "danger" | "primary" | "warning";
    confirmText: string;
  } | null>(null);

  // Edit form state
  const [editForm, setEditForm] = useState({ type: "sell", category: "other", title: "", description: "", price: "", contact: "" });
  const [editExistingImages, setEditExistingImages] = useState<string[]>([]);
  const [editNewFiles, setEditNewFiles] = useState<File[]>([]);
  const [editPreviews, setEditPreviews] = useState<string[]>([]);
  const [editPreviewIdx, setEditPreviewIdx] = useState<number | null>(null);

  useEffect(() => {
    fetch(`/api/market?id=${id}`)
      .then((r) => r.json())
      .then((data) => {
        setItem(data.item || null);
        setLoading(false);
      })
      .catch(() => setLoading(false));
  }, [id]);

  async function handleStatusChange(newStatus: string) {
    const res = await fetch("/api/market", {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ id, status: newStatus }),
    });
    if (res.ok) {
      const data = await res.json();
      if (newStatus === "active") {
        toast.success("已重新上架");
        setItem((prev) => prev ? { ...prev, status: "active" } : null);
      } else if (newStatus === "removed") {
        toast.success("已下架");
        setItem((prev) => prev ? { ...prev, status: "removed" } : null);
      } else if (newStatus === "sold") {
        toast.success("已标记为售出");
        setItem((prev) => prev ? { ...prev, status: "sold" } : null);
      }
    }
  }

  function handleClose() {
    setConfirmModal({
      title: "确认下架",
      description: "下架后该信息将不在列表中展示，但你随时可以重新上架。",
      action: async () => { await handleStatusChange("removed"); },
      icon: <ArrowDownCircle className="w-5 h-5" />,
      variant: "danger",
      confirmText: "确认下架",
    });
  }

  function handleRelist() {
    setConfirmModal({
      title: "重新上架",
      description: "上架后该信息将重新在二手交易列表中展示。",
      action: async () => { await handleStatusChange("active"); },
      icon: <ArrowUpCircle className="w-5 h-5" />,
      variant: "primary",
      confirmText: "确认上架",
    });
  }

  function handleSold() {
    setConfirmModal({
      title: "标记已售出",
      description: "标记后该商品将显示为已售状态，确认操作吗？",
      action: async () => { await handleStatusChange("sold"); },
      icon: <CheckCircle2 className="w-5 h-5" />,
      variant: "warning",
      confirmText: "标记已售",
    });
  }

  function handleDelete() {
    setConfirmModal({
      title: "删除信息",
      description: "删除后将彻底移除该条二手信息，无法恢复。确定要删除吗？",
      action: async () => {
        setDeleting(true);
        try {
          const res = await fetch(`/api/market?id=${id}`, { method: "DELETE" });
          if (res.ok) {
            toast.success("已删除");
            router.push("/market");
          } else {
            const data = await res.json();
            toast.error(data.message || "删除失败");
          }
        } catch {
          toast.error("网络错误");
        } finally {
          setDeleting(false);
        }
      },
      icon: <Trash2 className="w-5 h-5" />,
      variant: "danger",
      confirmText: "确认删除",
    });
  }

  function startEditing() {
    if (!item) return;
    setEditForm({
      type: item.type,
      category: item.category,
      title: item.title,
      description: item.description || "",
      price: item.price ? String(item.price) : "",
      contact: item.contact || "",
    });
    setEditExistingImages(parseImages(item.images));
    setEditNewFiles([]);
    setEditPreviews([]);
    setEditing(true);
  }

  function handleEditFileSelect(e: React.ChangeEvent<HTMLInputElement>) {
    const files = Array.from(e.target.files || []);
    const remaining = 9 - editExistingImages.length - editNewFiles.length;
    const toAdd = files.slice(0, remaining);
    if (files.length > remaining) toast.error(`最多9张图片，还能添加${remaining}张`);
    const newPreviews = toAdd.map((f) => URL.createObjectURL(f));
    setEditNewFiles((prev) => [...prev, ...toAdd]);
    setEditPreviews((prev) => [...prev, ...newPreviews]);
    if (fileInputRef.current) fileInputRef.current.value = "";
  }

  function removeExistingImage(index: number) {
    setEditExistingImages((prev) => prev.filter((_, i) => i !== index));
  }

  function removeNewFile(index: number) {
    URL.revokeObjectURL(editPreviews[index]);
    setEditNewFiles((prev) => prev.filter((_, i) => i !== index));
    setEditPreviews((prev) => prev.filter((_, i) => i !== index));
  }

  async function handleSaveEdit() {
    if (!editForm.title.trim()) return toast.error("请输入标题");
    setSaving(true);
    try {
      let imageUrls = [...editExistingImages];
      if (editNewFiles.length > 0) {
        const fd = new FormData();
        editNewFiles.forEach((f) => fd.append("files", f));
        const uploadRes = await fetch("/api/upload", { method: "POST", body: fd });
        const uploadData = await uploadRes.json();
        if (!uploadRes.ok) { toast.error(uploadData.message || "图片上传失败"); setSaving(false); return; }
        imageUrls = [...imageUrls, ...uploadData.urls];
      }

      const res = await fetch("/api/market", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          id,
          ...editForm,
          price: editForm.price,
          images: imageUrls,
        }),
      });
      const data = await res.json();
      if (res.ok && data.item) {
        setItem(data.item);
        setEditing(false);
        editPreviews.forEach((p) => URL.revokeObjectURL(p));
        setEditNewFiles([]);
        setEditPreviews([]);
        toast.success("修改已保存");
      } else {
        toast.error(data.message || "保存失败");
      }
    } catch {
      toast.error("网络错误");
    } finally {
      setSaving(false);
    }
  }

  function cancelEditing() {
    setEditing(false);
    editPreviews.forEach((p) => URL.revokeObjectURL(p));
    setEditNewFiles([]);
    setEditPreviews([]);
  }

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <Loader2 className="w-6 h-6 text-primary animate-spin" />
      </div>
    );
  }

  if (!item) {
    return (
      <div className="max-w-2xl mx-auto text-center py-16">
        <ShoppingBag className="w-16 h-16 mx-auto text-muted-foreground/20 mb-4" />
        <p className="text-muted-foreground">信息不存在或已删除</p>
        <button onClick={() => router.push("/market")} className="mt-4 px-4 py-2 bg-muted rounded-lg text-sm">
          返回列表
        </button>
      </div>
    );
  }

  const typeInfo = MARKET_TYPES.find((t) => t.value === item.type);
  const catInfo = MARKET_CATEGORIES.find((c) => c.value === item.category);
  const isOwner = (session?.user as any)?.id === item.userId;
  const images = parseImages(item.images);

  return (
    <div className="space-y-6">
      <button
        onClick={() => router.back()}
        className="flex items-center gap-2 text-sm text-muted-foreground hover:text-foreground transition-colors"
      >
        <ArrowLeft className="w-4 h-4" />
        返回二手交易
      </button>

      <div className="max-w-2xl bg-card border border-border rounded-2xl overflow-hidden">
        <div className="p-6">
          {editing ? (
            /* ===== 编辑模式 ===== */
            <div className="space-y-4">
              <h3 className="font-semibold">编辑二手信息</h3>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <label className="text-xs text-muted-foreground">类型</label>
                  <select
                    value={editForm.type}
                    onChange={(e) => setEditForm({ ...editForm, type: e.target.value })}
                    className="w-full px-3 py-2.5 bg-muted/50 border border-border rounded-lg text-sm"
                  >
                    {MARKET_TYPES.map((t) => (
                      <option key={t.value} value={t.value}>{t.label}</option>
                    ))}
                  </select>
                </div>
                <div className="space-y-2">
                  <label className="text-xs text-muted-foreground">分类</label>
                  <select
                    value={editForm.category}
                    onChange={(e) => setEditForm({ ...editForm, category: e.target.value })}
                    className="w-full px-3 py-2.5 bg-muted/50 border border-border rounded-lg text-sm"
                  >
                    {MARKET_CATEGORIES.map((c) => (
                      <option key={c.value} value={c.value}>{c.label}</option>
                    ))}
                  </select>
                </div>
                <div className="md:col-span-2 space-y-2">
                  <label className="text-xs text-muted-foreground">标题</label>
                  <input
                    value={editForm.title}
                    onChange={(e) => setEditForm({ ...editForm, title: e.target.value })}
                    placeholder="如：转让95新B&O音响"
                    className="w-full px-3 py-2.5 bg-muted/50 border border-border rounded-lg text-sm"
                  />
                </div>
                {/* 图片管理 */}
                <div className="md:col-span-2 space-y-2">
                  <label className="text-xs text-muted-foreground">图片（最多9张）</label>
                  <div className="flex flex-wrap gap-2">
                    {editExistingImages.map((url, i) => (
                      <div key={`existing-${i}`} className="relative w-20 h-20 rounded-lg overflow-hidden bg-muted border border-border group cursor-pointer" onClick={() => setEditPreviewIdx(i)}>
                        <Image src={url} alt={`已有图片 ${i + 1}`} fill className="object-cover" sizes="80px" unoptimized />
                        <button
                          type="button"
                          onClick={(e) => { e.stopPropagation(); removeExistingImage(i); }}
                          className="absolute top-0.5 right-0.5 w-5 h-5 bg-black/60 rounded-full flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity"
                        >
                          <X className="w-3 h-3 text-white" />
                        </button>
                      </div>
                    ))}
                    {editPreviews.map((src, i) => (
                      <div key={`new-${i}`} className="relative w-20 h-20 rounded-lg overflow-hidden bg-muted border border-border group cursor-pointer" onClick={() => setEditPreviewIdx(editExistingImages.length + i)}>
                        <Image src={src} alt={`新图片 ${i + 1}`} fill className="object-cover" sizes="80px" unoptimized />
                        <button
                          type="button"
                          onClick={(e) => { e.stopPropagation(); removeNewFile(i); }}
                          className="absolute top-0.5 right-0.5 w-5 h-5 bg-black/60 rounded-full flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity"
                        >
                          <X className="w-3 h-3 text-white" />
                        </button>
                      </div>
                    ))}
                    {editExistingImages.length + editNewFiles.length < 9 && (
                      <button
                        type="button"
                        onClick={() => fileInputRef.current?.click()}
                        className="w-20 h-20 rounded-lg border-2 border-dashed border-border hover:border-primary/50 flex flex-col items-center justify-center gap-1 text-muted-foreground hover:text-primary transition-colors"
                      >
                        <ImagePlus className="w-5 h-5" />
                        <span className="text-[10px]">{editExistingImages.length + editNewFiles.length}/9</span>
                      </button>
                    )}
                    <input
                      ref={fileInputRef}
                      type="file"
                      accept="image/*"
                      multiple
                      onChange={handleEditFileSelect}
                      className="hidden"
                    />
                  </div>
                </div>
                <div className="md:col-span-2 space-y-2">
                  <label className="text-xs text-muted-foreground">描述</label>
                  <textarea
                    value={editForm.description}
                    onChange={(e) => setEditForm({ ...editForm, description: e.target.value })}
                    placeholder="详细描述物品情况..."
                    rows={3}
                    className="w-full px-3 py-2.5 bg-muted/50 border border-border rounded-lg text-sm resize-none"
                  />
                </div>
                <div className="space-y-2">
                  <label className="text-xs text-muted-foreground">价格（元）</label>
                  <input
                    value={editForm.price}
                    onChange={(e) => setEditForm({ ...editForm, price: e.target.value })}
                    type="number"
                    placeholder="¥"
                    className="w-full px-3 py-2.5 bg-muted/50 border border-border rounded-lg text-sm"
                  />
                </div>
                <div className="space-y-2">
                  <label className="text-xs text-muted-foreground">联系方式</label>
                  <input
                    value={editForm.contact}
                    onChange={(e) => setEditForm({ ...editForm, contact: e.target.value })}
                    placeholder="微信/手机号"
                    className="w-full px-3 py-2.5 bg-muted/50 border border-border rounded-lg text-sm"
                  />
                </div>
              </div>
              <div className="flex gap-2 pt-2">
                <button
                  onClick={handleSaveEdit}
                  disabled={saving}
                  className="px-4 py-2 bg-primary text-primary-foreground rounded-lg text-sm font-medium disabled:opacity-50 flex items-center gap-2"
                >
                  {saving && <Loader2 className="w-3.5 h-3.5 animate-spin" />}
                  {saving ? "保存中..." : "保存修改"}
                </button>
                <button
                  onClick={handleDelete}
                  disabled={deleting}
                  className="px-4 py-2 bg-red-500/10 text-red-500 hover:bg-red-500/20 rounded-lg text-sm flex items-center gap-1.5 transition-colors"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                  {deleting ? "删除中..." : "删除"}
                </button>
                <div className="flex-1" />
                <button onClick={cancelEditing} className="px-4 py-2 bg-muted rounded-lg text-sm">取消</button>
              </div>
            </div>
          ) : (
            /* ===== 查看模式 ===== */
            <>
              {/* 类型标签和状态 */}
              <div className="flex items-center justify-between mb-4">
                <span className={`flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-xs font-medium ${
                  item.type === "sell" ? "bg-emerald-500/10 text-emerald-500" :
                  item.type === "buy" ? "bg-blue-500/10 text-blue-500" :
                  "bg-primary/10 text-primary"
                }`}>
                  {typeInfo?.label}
                </span>
                {item.status === "sold" && (
                  <span className="flex items-center gap-1 px-2 py-1 bg-muted rounded-lg text-xs text-muted-foreground">
                    <CheckCircle2 className="w-3 h-3" /> 已售出
                  </span>
                )}
                {item.status === "removed" && (
                  <span className="flex items-center gap-1 px-2 py-1 bg-destructive/10 rounded-lg text-xs text-destructive">
                    <Ban className="w-3 h-3" /> 已关闭
                  </span>
                )}
              </div>

              <h1 className="text-xl font-bold mb-2">{item.title}</h1>

              {item.price && (
                <p className="text-2xl font-bold text-primary mb-4">¥{item.price.toLocaleString()}</p>
              )}

              {/* 图片展示 */}
              {images.length > 0 && (
                <div className="flex gap-2 overflow-x-auto pb-2 mb-4 -mx-1 px-1">
                  {images.map((url: string, i: number) => (
                    <div
                      key={i}
                      className="relative w-24 h-24 flex-shrink-0 rounded-lg overflow-hidden bg-muted border border-border cursor-pointer hover:opacity-90 transition-opacity"
                      onClick={() => setLightboxIndex(i)}
                    >
                      <Image src={url} alt={`${item.title} ${i + 1}`} fill className="object-cover" sizes="96px" unoptimized />
                    </div>
                  ))}
                </div>
              )}

              <div className="flex items-center gap-3 mb-4 text-xs text-muted-foreground">
                <span className="flex items-center gap-1 px-2 py-0.5 bg-muted rounded">
                  <Tag className="w-3 h-3" />
                  {catInfo?.label || item.category}
                </span>
              </div>

              {item.description && (
                <div className="mb-6">
                  <h3 className="text-xs text-muted-foreground font-medium mb-2">描述</h3>
                  <p className="text-sm text-foreground/90 leading-relaxed whitespace-pre-wrap">{item.description}</p>
                </div>
              )}

              <div className="border-t border-border pt-4 space-y-3">
                {item.contact && (
                  <div className="flex items-center gap-2 text-sm">
                    <Phone className="w-4 h-4 text-primary flex-shrink-0" />
                    <span className="text-foreground/90">{item.contact}</span>
                  </div>
                )}
                <div className="flex items-center gap-2 text-sm">
                  <User className="w-4 h-4 text-muted-foreground flex-shrink-0" />
                  <span className="text-muted-foreground">
                    发布者：{item.user?.name}
                  </span>
                </div>
                <div className="flex items-center gap-2 text-sm">
                  <Clock className="w-4 h-4 text-muted-foreground flex-shrink-0" />
                  <span className="text-muted-foreground">
                    {new Date(item.createdAt).toLocaleString("zh-CN", {
                      year: "numeric", month: "2-digit", day: "2-digit", hour: "2-digit", minute: "2-digit", second: "2-digit"
                    })}
                  </span>
                </div>
              </div>
            </>
          )}
        </div>

        {/* 操作按钮（仅发布者） */}
        {isOwner && !editing && item.status === "active" && (
          <div className="flex gap-3 px-6 pb-6">
            <button
              onClick={startEditing}
              className="px-4 py-2.5 bg-muted rounded-xl text-sm text-muted-foreground hover:bg-primary/10 hover:text-primary transition-all flex items-center gap-1.5"
            >
              <Edit3 className="w-3.5 h-3.5" /> 编辑
            </button>
            <button
              onClick={handleSold}
              className="flex-1 flex items-center justify-center gap-2 px-4 py-2.5 bg-primary text-primary-foreground rounded-xl text-sm font-medium hover:bg-primary/90 transition-all"
            >
              <CheckCircle2 className="w-4 h-4" /> 标记已售出
            </button>
            <button
              onClick={handleClose}
              className="px-4 py-2.5 bg-muted rounded-xl text-sm text-muted-foreground hover:bg-destructive/10 hover:text-destructive transition-all"
              title="下架"
            >
              <ArrowDownCircle className="w-4 h-4" />
            </button>
            <button
              onClick={handleDelete}
              disabled={deleting}
              className="px-4 py-2.5 bg-muted rounded-xl text-sm text-muted-foreground hover:bg-red-500/10 hover:text-red-500 transition-all"
              title="删除"
            >
              <Trash2 className="w-4 h-4" />
            </button>
          </div>
        )}
        {isOwner && !editing && (item.status === "removed" || item.status === "sold") && (
          <div className="flex gap-3 px-6 pb-6">
            <button
              onClick={handleRelist}
              className="flex-1 flex items-center justify-center gap-2 px-4 py-2.5 bg-primary text-primary-foreground rounded-xl text-sm font-medium hover:bg-primary/90 transition-all"
            >
              <ArrowUpCircle className="w-4 h-4" /> 重新上架
            </button>
            <button
              onClick={handleDelete}
              disabled={deleting}
              className="px-4 py-2.5 bg-muted rounded-xl text-sm text-muted-foreground hover:bg-red-500/10 hover:text-red-500 transition-all"
              title="删除"
            >
              <Trash2 className="w-4 h-4" />
            </button>
          </div>
        )}
      </div>

      {/* 灯箱 — 查看模式 */}
      {lightboxIndex !== null && !editing && (
        <div
          className="fixed inset-0 z-50 bg-black/80 flex items-center justify-center"
          onClick={() => setLightboxIndex(null)}
        >
          <button
            className="absolute top-4 right-4 w-10 h-10 bg-black/50 rounded-full flex items-center justify-center text-white hover:bg-black/70 transition-colors"
            onClick={() => setLightboxIndex(null)}
          >
            <X className="w-5 h-5" />
          </button>
          {images.length > 1 && (
            <>
              <button
                className="absolute left-4 top-1/2 -translate-y-1/2 w-10 h-10 bg-black/50 rounded-full flex items-center justify-center text-white hover:bg-black/70 transition-colors"
                onClick={(e) => { e.stopPropagation(); setLightboxIndex((lightboxIndex - 1 + images.length) % images.length); }}
              >
                <ChevronLeft className="w-5 h-5" />
              </button>
              <button
                className="absolute right-4 top-1/2 -translate-y-1/2 w-10 h-10 bg-black/50 rounded-full flex items-center justify-center text-white hover:bg-black/70 transition-colors"
                onClick={(e) => { e.stopPropagation(); setLightboxIndex((lightboxIndex + 1) % images.length); }}
              >
                <ChevronRight className="w-5 h-5" />
              </button>
            </>
          )}
          <div className="relative w-full max-w-3xl max-h-[80vh] aspect-[4/3] mx-4" onClick={(e) => e.stopPropagation()}>
            <Image
              src={images[lightboxIndex]}
              alt={`${item.title} ${lightboxIndex + 1}`}
              fill
              className="object-contain"
              sizes="(max-width: 1024px) 100vw, 768px"
              unoptimized
            />
          </div>
          <div className="absolute bottom-6 text-white text-sm">
            {lightboxIndex + 1} / {images.length}
          </div>
        </div>
      )}

      {/* 确认弹窗 */}
      {confirmModal && (
        <div
          className="fixed inset-0 z-50 bg-black/50 flex items-center justify-center p-4"
          onClick={() => setConfirmModal(null)}
        >
          <div
            className="bg-card border border-border rounded-2xl w-full max-w-sm shadow-2xl animate-in zoom-in-95 duration-200"
            onClick={(e) => e.stopPropagation()}
          >
            {/* 头部图标 */}
            <div className="px-6 pt-6 pb-2 flex flex-col items-center text-center">
              <div className={`w-12 h-12 rounded-full flex items-center justify-center mb-3 ${
                confirmModal.variant === "danger" ? "bg-red-500/10 text-red-500" :
                confirmModal.variant === "warning" ? "bg-amber-500/10 text-amber-500" :
                "bg-primary/10 text-primary"
              }`}>
                {confirmModal.icon}
              </div>
              <h3 className="text-lg font-semibold">{confirmModal.title}</h3>
              <p className="text-sm text-muted-foreground mt-1.5">{confirmModal.description}</p>
            </div>

            {/* 按钮 */}
            <div className="px-6 pb-6 pt-4 flex gap-3">
              <button
                onClick={() => setConfirmModal(null)}
                className="flex-1 px-4 py-2.5 bg-muted rounded-xl text-sm font-medium hover:bg-muted/80 transition-colors"
              >
                取消
              </button>
              <button
                onClick={() => {
                  const action = confirmModal.action;
                  setConfirmModal(null);
                  action();
                }}
                className={`flex-1 px-4 py-2.5 rounded-xl text-sm font-medium text-white transition-colors ${
                  confirmModal.variant === "danger" ? "bg-red-500 hover:bg-red-600" :
                  confirmModal.variant === "warning" ? "bg-amber-500 hover:bg-amber-600" :
                  "bg-primary hover:bg-primary/90"
                }`}
              >
                {confirmModal.confirmText}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* 灯箱 — 编辑模式 */}
      {editPreviewIdx !== null && editing && (() => {
        const editAllImages = [...editExistingImages, ...editPreviews];
        return (
          <div
            className="fixed inset-0 z-50 bg-black/80 flex items-center justify-center"
            onClick={() => setEditPreviewIdx(null)}
          >
            <button
              className="absolute top-4 right-4 w-10 h-10 bg-black/50 rounded-full flex items-center justify-center text-white hover:bg-black/70 transition-colors"
              onClick={() => setEditPreviewIdx(null)}
            >
              <X className="w-5 h-5" />
            </button>
            {editAllImages.length > 1 && (
              <>
                <button
                  className="absolute left-4 top-1/2 -translate-y-1/2 w-10 h-10 bg-black/50 rounded-full flex items-center justify-center text-white hover:bg-black/70 transition-colors"
                  onClick={(e) => { e.stopPropagation(); setEditPreviewIdx((editPreviewIdx - 1 + editAllImages.length) % editAllImages.length); }}
                >
                  <ChevronLeft className="w-5 h-5" />
                </button>
                <button
                  className="absolute right-4 top-1/2 -translate-y-1/2 w-10 h-10 bg-black/50 rounded-full flex items-center justify-center text-white hover:bg-black/70 transition-colors"
                  onClick={(e) => { e.stopPropagation(); setEditPreviewIdx((editPreviewIdx + 1) % editAllImages.length); }}
                >
                  <ChevronRight className="w-5 h-5" />
                </button>
              </>
            )}
            <div className="relative w-full max-w-3xl max-h-[80vh] aspect-[4/3] mx-4" onClick={(e) => e.stopPropagation()}>
              <Image
                src={editAllImages[editPreviewIdx]}
                alt={`预览 ${editPreviewIdx + 1}`}
                fill
                className="object-contain"
                sizes="(max-width: 1024px) 100vw, 768px"
                unoptimized
              />
            </div>
            <div className="absolute bottom-6 text-white text-sm">
              {editPreviewIdx + 1} / {editAllImages.length}
            </div>
          </div>
        );
      })()}
    </div>
  );
}
