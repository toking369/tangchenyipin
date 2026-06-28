"use client";

import { useState, useEffect, useCallback, useRef } from "react";
import { useSession } from "next-auth/react";
import { useParams, useRouter } from "next/navigation";
import {
  ArrowLeft,
  Clock,
  User,
  MessageCircle,
  Send,
  Loader2,
  Edit3,
  X,
  CornerDownRight,
  Trash2,
  ImagePlus,
  Upload,
} from "lucide-react";
import toast from "react-hot-toast";

interface Post {
  id: string;
  title: string;
  content: string;
  type: string;
  category: string;
  images?: string;
  createdAt: string;
  author: { id: string; name: string; avatar?: string };
  _count: { comments: number };
}

interface CommentData {
  id: string;
  content: string;
  createdAt: string;
  author: { id: string; name: string; avatar?: string };
  replies?: CommentData[];
}

export default function ForumPostPage() {
  const params = useParams();
  const router = useRouter();
  const { data: session } = useSession();
  const user = session?.user as any;
  const postId = params.id as string;
  const isAdmin = user?.role === "admin" || user?.role === "committee";

  const [post, setPost] = useState<Post | null>(null);
  const [loading, setLoading] = useState(true);
  const [comments, setComments] = useState<CommentData[]>([]);
  const [loadingComments, setLoadingComments] = useState(false);
  const [commentInput, setCommentInput] = useState("");
  const [submittingComment, setSubmittingComment] = useState(false);
  const [previewImage, setPreviewImage] = useState<string | null>(null);

  // 编辑相关
  const [editing, setEditing] = useState(false);
  const [editForm, setEditForm] = useState({ title: "", content: "" });
  const [editImages, setEditImages] = useState<string[]>([]);
  const [uploadingImage, setUploadingImage] = useState(false);
  const [saving, setSaving] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const editImageInputRef = useRef<HTMLInputElement>(null);

  // 确认弹窗状态
  const [confirmModal, setConfirmModal] = useState<{
    title: string;
    description: string;
    action: () => Promise<void>;
    icon: React.ReactNode;
    variant: "danger" | "primary" | "warning";
    confirmText: string;
  } | null>(null);

  // 回复相关
  const [replyingTo, setReplyingTo] = useState<{ id: string; name: string } | null>(null);
  const [replyInput, setReplyInput] = useState("");
  const [submittingReply, setSubmittingReply] = useState(false);

  // 加载帖子
  const fetchPost = useCallback(async () => {
    try {
      const res = await fetch(`/api/forum/posts/${postId}`);
      if (res.ok) {
        const data = await res.json();
        setPost(data.post);
        setEditForm({ title: data.post.title, content: data.post.content });
        setEditImages(parseImages(data.post.images));
      } else {
        toast.error("帖子不存在");
        router.push("/forum");
      }
    } catch {
      toast.error("加载帖子失败");
    } finally {
      setLoading(false);
    }
  }, [postId, router]);

  // 加载评论
  const fetchComments = useCallback(async () => {
    setLoadingComments(true);
    try {
      const res = await fetch(`/api/forum/posts/${postId}/comments`);
      if (res.ok) {
        const data = await res.json();
        setComments(data.comments);
      }
    } catch {
      toast.error("加载评论失败");
    } finally {
      setLoadingComments(false);
    }
  }, [postId]);

  useEffect(() => {
    fetchPost();
    fetchComments();
  }, [fetchPost, fetchComments]);

  // 提交顶级评论
  async function handleComment() {
    if (!commentInput.trim()) return;
    setSubmittingComment(true);
    try {
      const res = await fetch(`/api/forum/posts/${postId}/comments`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ content: commentInput, parentId: null }),
      });
      if (res.ok) {
        const data = await res.json();
        setComments((prev) => [...prev, data.comment]);
        setPost((prev) =>
          prev ? { ...prev, _count: { comments: prev._count.comments + 1 } } : prev
        );
        setCommentInput("");
      } else {
        const err = await res.json();
        toast.error(err.message || "发表失败");
      }
    } catch {
      toast.error("发表失败");
    } finally {
      setSubmittingComment(false);
    }
  }

  // 提交内联回复
  async function handleReply() {
    if (!replyInput.trim() || !replyingTo) return;
    setSubmittingReply(true);

    // 找到顶层父评论 ID（处理回复嵌套回复的情况，支持4层）
    let parentCommentId = replyingTo.id;
    let parentIsReply = false;
    for (const comment of comments) {
      // 检查二级回复
      if (comment.replies?.some((r) => r.id === replyingTo.id)) {
        parentCommentId = comment.id;
        break;
      }
      // 检查三级回复
      for (const reply of comment.replies || []) {
        if (reply.replies?.some((r) => r.id === replyingTo.id)) {
          parentCommentId = reply.id;
          parentIsReply = true;
          break;
        }
        // 检查四级回复
        for (const subReply of reply.replies || []) {
          if (subReply.replies?.some((r) => r.id === replyingTo.id)) {
            parentCommentId = subReply.id;
            parentIsReply = true;
            break;
          }
        }
        if (parentIsReply) break;
      }
      if (parentIsReply) break;
    }

    try {
      const res = await fetch(`/api/forum/posts/${postId}/comments`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          content: `回复 @${replyingTo.name} ${replyInput}`,
          parentId: parentCommentId,
        }),
      });
      if (res.ok) {
        const data = await res.json();
        setComments((prev) => {
          // 父评论是根评论 -> 添加到其 replies（二级）
          if (prev.some((c) => c.id === parentCommentId)) {
            return prev.map((c) =>
              c.id === parentCommentId
                ? { ...c, replies: [...(c.replies || []), data.comment] }
                : c
            );
          }
          // 父评论是二级回复 -> 添加到其 replies（三级）
          if (prev.some((c) => c.replies?.some((r) => r.id === parentCommentId))) {
            return prev.map((c) => ({
              ...c,
              replies: c.replies?.map((r) =>
                r.id === parentCommentId
                  ? { ...r, replies: [...(r.replies || []), data.comment] }
                  : r
              ),
            }));
          }
          // 父评论是三级回复 -> 添加到其 replies（四级）
          return prev.map((c) => ({
            ...c,
            replies: c.replies?.map((r) => ({
              ...r,
              replies: r.replies?.map((sr) =>
                sr.id === parentCommentId
                  ? { ...sr, replies: [...(sr.replies || []), data.comment] }
                  : sr
              ),
            })),
          }));
        });
        setPost((prev) =>
          prev ? { ...prev, _count: { comments: prev._count.comments + 1 } } : prev
        );
        setReplyInput("");
        setReplyingTo(null);
      } else {
        const err = await res.json();
        toast.error(err.message || "回复失败");
      }
    } catch {
      toast.error("回复失败");
    } finally {
      setSubmittingReply(false);
    }
  }

  // 删除评论
  function handleDeleteComment(commentId: string, isReply: boolean, parentCommentId?: string) {
    setConfirmModal({
      title: "删除评论",
      description: "删除后该评论及其所有回复将被移除，无法恢复。确定要删除吗？",
      action: async () => {
        try {
          const res = await fetch(`/api/forum/posts/${postId}/comments/${commentId}`, {
            method: "DELETE",
          });
          if (res.ok) {
            if (isReply && parentCommentId) {
              setComments((prev) => {
                // 父评论是根评论 -> 从二级中删除
                if (prev.some((c) => c.id === parentCommentId)) {
                  return prev.map((c) =>
                    c.id === parentCommentId
                      ? { ...c, replies: (c.replies || []).filter((r) => r.id !== commentId) }
                      : c
                  );
                }
                // 父评论是二级回复 -> 从三级中删除
                if (prev.some((c) => c.replies?.some((r) => r.id === parentCommentId))) {
                  return prev.map((c) => ({
                    ...c,
                    replies: c.replies?.map((r) =>
                      r.id === parentCommentId
                        ? { ...r, replies: (r.replies || []).filter((sr) => sr.id !== commentId) }
                        : r
                    ),
                  }));
                }
                // 父评论是三级回复 -> 从四级中删除
                return prev.map((c) => ({
                  ...c,
                  replies: c.replies?.map((r) => ({
                    ...r,
                    replies: r.replies?.map((sr) =>
                      sr.id === parentCommentId
                        ? { ...sr, replies: (sr.replies || []).filter((ssr) => ssr.id !== commentId) }
                        : sr
                    ),
                  })),
                }));
              });
            } else {
              setComments((prev) => prev.filter((c) => c.id !== commentId));
            }
            setPost((prev) =>
              prev ? { ...prev, _count: { comments: Math.max(0, prev._count.comments - 1) } } : prev
            );
            toast.success("评论已删除");
          } else {
            const err = await res.json();
            toast.error(err.message || "删除失败");
          }
        } catch {
          toast.error("删除失败");
        }
      },
      icon: <Trash2 className="w-5 h-5" />,
      variant: "danger",
      confirmText: "确认删除",
    });
  }

  // 上传图片
  async function handleImageUpload(e: React.ChangeEvent<HTMLInputElement>) {
    const files = Array.from(e.target.files || []);
    if (files.length === 0) return;
    const remaining = 9 - editImages.length;
    if (files.length > remaining) {
      toast.error(`最多9张图片，还能添加${remaining}张`);
      return;
    }
    setUploadingImage(true);
    try {
      for (const file of files.slice(0, remaining)) {
        const fd = new FormData();
        fd.append("file", file);
        const res = await fetch("/api/upload/forum", { method: "POST", body: fd });
        if (res.ok) {
          const data = await res.json();
          setEditImages((prev) => [...prev, data.url]);
        } else {
          const err = await res.json();
          toast.error(err.message || "上传失败");
        }
      }
    } catch {
      toast.error("图片上传失败");
    } finally {
      setUploadingImage(false);
      if (editImageInputRef.current) editImageInputRef.current.value = "";
    }
  }

  // 删除编辑中的图片
  function handleRemoveEditImage(index: number) {
    setEditImages((prev) => prev.filter((_, i) => i !== index));
  }

  // 保存编辑
  async function handleSaveEdit() {
    if (!editForm.title.trim() || !editForm.content.trim()) {
      toast.error("标题和内容不能为空");
      return;
    }
    setSaving(true);
    try {
      const res = await fetch(`/api/forum/posts/${postId}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          title: editForm.title.trim(),
          content: editForm.content.trim(),
          images: editImages.length > 0 ? JSON.stringify(editImages) : "",
        }),
      });
      if (res.ok) {
        const data = await res.json();
        setPost(data.post);
        setEditing(false);
        toast.success("编辑成功");
      } else {
        const err = await res.json();
        toast.error(err.message || "编辑失败");
      }
    } catch {
      toast.error("编辑失败");
    } finally {
      setSaving(false);
    }
  }

  // 删除帖子
  async function handleDelete() {
    setConfirmModal({
      title: "删除帖子",
      description: "删除后将彻底移除该帖子及所有评论，无法恢复。确定要删除吗？",
      action: async () => {
        setDeleting(true);
        try {
          const res = await fetch(`/api/forum/posts/${postId}`, { method: "DELETE" });
          if (res.ok) {
            toast.success("帖子已删除");
            router.push("/forum");
          } else {
            const err = await res.json();
            toast.error(err.message || "删除失败");
          }
        } catch {
          toast.error("删除失败");
        } finally {
          setDeleting(false);
        }
      },
      icon: <Trash2 className="w-5 h-5" />,
      variant: "danger",
      confirmText: "确认删除",
    });
  }

  function formatTime(d: string) {
    const date = new Date(d);
    const now = new Date();
    const diff = now.getTime() - date.getTime();
    const mins = Math.floor(diff / 60000);
    if (mins < 1) return "刚刚";
    if (mins < 60) return `${mins}分钟前`;
    const hours = Math.floor(mins / 60);
    if (hours < 24) return `${hours}小时前`;
    return date.toLocaleDateString("zh-CN", {
      month: "short",
      day: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    });
  }

  function parseImages(raw?: string): string[] {
    if (!raw) return [];
    try { return JSON.parse(raw); }
    catch { return []; }
  }

  if (!session) return null;

  if (loading) {
    return (
      <div className="flex items-center justify-center h-60">
        <Loader2 className="w-6 h-6 animate-spin text-muted-foreground" />
      </div>
    );
  }

  if (!post) {
    return (
      <div className="flex flex-col items-center justify-center h-60 text-muted-foreground gap-2">
        <p className="text-sm">帖子不存在</p>
        <button onClick={() => router.push("/forum")} className="text-sm text-primary hover:underline">返回贴吧</button>
      </div>
    );
  }

  const isAuthor = user?.id === post.author.id;

  return (
    <div className="h-[calc(100vh-5rem)] lg:h-[calc(100vh-3rem)] flex flex-col">
      {/* 顶部导航 */}
      <div className="flex items-center gap-3 mb-4 flex-shrink-0">
        <button
          onClick={() => router.push("/forum")}
          className="p-2 rounded-xl hover:bg-muted transition-colors"
        >
          <ArrowLeft className="w-5 h-5" />
        </button>
        <div className="flex-1 min-w-0">
          <h1 className="text-lg font-bold truncate">
            {editing ? "编辑帖子" : post.title}
          </h1>
        </div>
        {isAuthor && !editing && (
          <button
            onClick={() => {
              setEditForm({ title: post.title, content: post.content });
              setEditImages(parseImages(post.images));
              setEditing(true);
            }}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-muted hover:bg-muted/80 text-sm text-muted-foreground hover:text-foreground transition-all"
          >
            <Edit3 className="w-3.5 h-3.5" />
            编辑
          </button>
        )}
      </div>

      {/* 内容区 */}
      <div className="flex-1 overflow-y-auto">
        {editing ? (
          /* 编辑模式 */
          <div className="bg-card border border-border rounded-2xl p-5 space-y-4">
            <div>
              <label className="block text-xs font-medium text-foreground mb-1.5">标题</label>
              <input
                value={editForm.title}
                onChange={(e) => setEditForm({ ...editForm, title: e.target.value })}
                className="w-full px-4 py-2.5 rounded-xl bg-muted/50 border border-border text-sm focus:outline-none focus:border-primary transition-colors"
                placeholder="帖子标题"
                maxLength={100}
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-foreground mb-1.5">内容</label>
              <textarea
                value={editForm.content}
                onChange={(e) => setEditForm({ ...editForm, content: e.target.value })}
                rows={8}
                className="w-full px-4 py-3 rounded-xl bg-muted/50 border border-border text-sm focus:outline-none focus:border-primary transition-colors resize-none"
                placeholder="帖子内容"
              />
            </div>

            {/* 图片编辑 */}
            <div>
              <label className="block text-xs font-medium text-foreground mb-1.5">
                图片 <span className="text-muted-foreground">（最多9张）</span>
              </label>
              <div className="flex flex-wrap gap-2">
                {editImages.map((url, i) => (
                  <div
                    key={i}
                    className="relative w-20 h-20 rounded-xl overflow-hidden bg-muted border border-border group"
                  >
                    <img
                      src={url}
                      alt={`图片 ${i + 1}`}
                      className="w-full h-full object-cover"
                    />
                    <button
                      type="button"
                      onClick={() => handleRemoveEditImage(i)}
                      className="absolute top-0.5 right-0.5 w-5 h-5 rounded-full bg-black/60 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity"
                    >
                      <X className="w-3 h-3 text-white" />
                    </button>
                  </div>
                ))}
                {editImages.length < 9 && (
                  <button
                    type="button"
                    onClick={() => editImageInputRef.current?.click()}
                    disabled={uploadingImage}
                    className="w-20 h-20 rounded-xl border-2 border-dashed border-border hover:border-primary/40 flex flex-col items-center justify-center gap-0.5 text-muted-foreground hover:text-primary transition-all disabled:opacity-50"
                  >
                    {uploadingImage ? (
                      <Loader2 className="w-5 h-5 animate-spin" />
                    ) : (
                      <>
                        <ImagePlus className="w-5 h-5" />
                        <span className="text-[9px]">{editImages.length}/9</span>
                      </>
                    )}
                  </button>
                )}
                <input
                  ref={editImageInputRef}
                  type="file"
                  accept="image/*"
                  onChange={handleImageUpload}
                  className="hidden"
                />
              </div>
            </div>

            {/* 操作按钮 */}
            <div className="flex items-center gap-3 pt-1">
              <button
                onClick={handleSaveEdit}
                disabled={saving || deleting || uploadingImage}
                className="px-6 py-2.5 rounded-xl bg-primary text-primary-foreground text-sm font-semibold hover:bg-primary/90 disabled:opacity-50 transition-all flex items-center gap-2 shadow-sm shadow-primary/20"
              >
                {saving ? (
                  <>
                    <Loader2 className="w-4 h-4 animate-spin" />
                    保存中...
                  </>
                ) : (
                  <>
                    <Upload className="w-4 h-4" />
                    发布更新
                  </>
                )}
              </button>
              <button
                onClick={handleDelete}
                disabled={saving || deleting}
                className="px-3 py-2.5 rounded-xl bg-muted text-sm text-muted-foreground hover:bg-red-500/10 hover:text-red-500 transition-all"
                title="删除帖子"
              >
                {deleting ? (
                  <Loader2 className="w-4 h-4 animate-spin" />
                ) : (
                  <Trash2 className="w-4 h-4" />
                )}
              </button>

              <div className="flex-1" />

              <button
                onClick={() => {
                  setEditing(false);
                  setEditForm({ title: post.title, content: post.content });
                  setEditImages(parseImages(post.images));
                }}
                disabled={saving || deleting}
                className="px-5 py-2.5 rounded-xl bg-muted text-sm font-medium hover:bg-muted/80 transition-all disabled:opacity-50"
              >
                取消
              </button>
            </div>
          </div>
        ) : (
          /* 浏览模式 */
          <>
            {/* 帖子卡片 */}
            <div className="bg-card border border-border rounded-2xl p-5 mb-4">
              {/* 作者信息 */}
              <div className="flex items-center gap-2.5 mb-4">
                <div className="w-9 h-9 rounded-full bg-primary/10 flex items-center justify-center text-sm font-bold text-primary flex-shrink-0">
                  {post.author.name?.[0] || "?"}
                </div>
                <div>
                  <p className="text-sm font-medium">{post.author.name}</p>
                  <p className="text-xs text-muted-foreground">
                    {formatTime(post.createdAt)}
                  </p>
                </div>
              </div>

              {/* 帖子内容 */}
              <h2 className="text-lg font-bold mb-2">{post.title}</h2>
              <p className="text-sm text-foreground/85 whitespace-pre-wrap leading-relaxed">
                {post.content}
              </p>

              {/* 图片 */}
              {parseImages(post.images).length > 0 && (
                <div className="flex flex-wrap gap-2 mt-4">
                  {parseImages(post.images).map((url, i) => (
                    <button
                      key={i}
                      onClick={() => setPreviewImage(url)}
                      className="flex-shrink-0"
                    >
                      <img
                        src={url}
                        alt={`图片 ${i + 1}`}
                        className="w-24 h-24 rounded-xl object-cover border border-border hover:opacity-85 transition-opacity"
                      />
                    </button>
                  ))}
                </div>
              )}
            </div>

            {/* 评论区域 */}
            <div>
              <h3 className="text-sm font-semibold mb-3 flex items-center gap-2">
                <MessageCircle className="w-4 h-4" />
                评论 ({post._count.comments})
              </h3>

              {loadingComments ? (
                <div className="flex justify-center py-8">
                  <Loader2 className="w-5 h-5 animate-spin text-muted-foreground" />
                </div>
              ) : comments.length === 0 ? (
                <p className="text-sm text-muted-foreground text-center py-8">
                  暂无评论，来说两句吧
                </p>
              ) : (
                <div className="space-y-3 pb-4">
                  {comments.map((c) => (
                    <div key={c.id}>
                      {/* 主评论 */}
                      <div className={`bg-card border rounded-xl p-3.5 transition-all ${
                        replyingTo?.id === c.id
                          ? "border-primary/40 ring-1 ring-primary/20"
                          : "border-border"
                      }`}>
                        <div className="flex items-center gap-2 mb-1.5">
                          <div className="w-6 h-6 rounded-full bg-muted flex items-center justify-center text-[10px] font-bold text-muted-foreground flex-shrink-0">
                            {c.author.name?.[0] || "?"}
                          </div>
                          <span className="text-xs font-medium">{c.author.name}</span>
                          <span className="text-[10px] text-muted-foreground/75 dark:text-muted-foreground/60 ml-auto">
                            {formatTime(c.createdAt)}
                          </span>
                        </div>
                        <p className="text-sm ml-8 mb-1.5">{c.content}</p>
                        <div className="ml-8 flex items-center gap-3">
                          {user?.id !== c.author.id && (
                            <button
                              onClick={() => setReplyingTo(
                                replyingTo?.id === c.id ? null : { id: c.id, name: c.author.name }
                              )}
                              className={`flex items-center gap-1 text-[11px] transition-colors ${
                                replyingTo?.id === c.id
                                  ? "text-primary font-medium"
                                  : "text-muted-foreground hover:text-primary"
                              }`}
                            >
                              <CornerDownRight className="w-3 h-3" />
                              {replyingTo?.id === c.id ? "取消回复" : "回复"}
                            </button>
                          )}
                          {(user?.id === c.author.id || isAdmin) && (
                            <button
                              onClick={() => handleDeleteComment(c.id, false)}
                              className="flex items-center gap-1 text-[11px] text-muted-foreground hover:text-red-500 transition-colors"
                              title="删除评论"
                            >
                              <Trash2 className="w-3 h-3" />
                              删除
                            </button>
                          )}
                        </div>
                      </div>

                      {/* 内联回复输入 */}
                      {replyingTo?.id === c.id && (
                        <div className="ml-6 pl-4 mt-2 flex gap-2 border-l-2 border-primary/30">
                          <input
                            value={replyInput}
                            onChange={(e) => setReplyInput(e.target.value)}
                            onKeyDown={(e) => {
                              if (e.key === "Enter" && !e.shiftKey) {
                                e.preventDefault();
                                handleReply();
                              }
                            }}
                            placeholder={`回复 ${c.author.name}...`}
                            maxLength={500}
                            autoFocus
                            className="flex-1 px-3 py-2 rounded-xl bg-white border border-border text-xs focus:outline-none focus:border-primary transition-colors dark:bg-muted/50"
                          />
                          <button
                            onClick={handleReply}
                            disabled={!replyInput.trim() || submittingReply}
                            className="px-3 py-2 rounded-xl bg-primary text-primary-foreground text-xs font-medium hover:bg-primary/90 disabled:opacity-40 transition-all flex items-center gap-1"
                          >
                            {submittingReply ? (
                              <Loader2 className="w-3 h-3 animate-spin" />
                            ) : (
                              <Send className="w-3 h-3" />
                            )}
                          </button>
                        </div>
                      )}

                      {/* 回复列表 */}
                      {c.replies && c.replies.length > 0 && (
                        <div className="ml-6 pl-4 mt-1.5 space-y-1.5 border-l-2 border-l-muted-foreground/20 dark:border-l-border/60">
                          {c.replies.map((reply) => (
                            <div
                              key={reply.id}
                              className={`bg-muted/60 border rounded-xl p-3 transition-all dark:bg-muted/30 border-l-2 ${
                                replyingTo?.id === reply.id
                                  ? "border-primary/40 ring-1 ring-primary/20 border-l-primary/40"
                                  : "border-border dark:border-border/50 border-l-muted-foreground/20 dark:border-l-border/60"
                              }`}
                            >
                              <div className="flex items-center gap-2 mb-1">
                                <div className="w-5 h-5 rounded-full bg-muted flex items-center justify-center text-[9px] font-bold text-muted-foreground flex-shrink-0">
                                  {reply.author.name?.[0] || "?"}
                                </div>
                                <span className="text-[11px] font-medium">{reply.author.name}</span>
                                <span className="text-[10px] text-muted-foreground/75 dark:text-muted-foreground/60 ml-auto">
                                  {formatTime(reply.createdAt)}
                                </span>
                              </div>
                              <p className="text-[13px] ml-[28px] mb-1">{reply.content}</p>
                              <div className="ml-[28px] flex items-center gap-3">
                                {user?.id !== reply.author.id && (
                                  <button
                                    onClick={() => setReplyingTo(
                                      replyingTo?.id === reply.id ? null : { id: reply.id, name: reply.author.name }
                                    )}
                                    className={`flex items-center gap-1 text-[11px] transition-colors ${
                                      replyingTo?.id === reply.id
                                        ? "text-primary font-medium"
                                        : "text-muted-foreground hover:text-primary"
                                    }`}
                                  >
                                    <CornerDownRight className="w-3 h-3" />
                                    {replyingTo?.id === reply.id ? "取消回复" : "回复"}
                                  </button>
                                )}
                                {(user?.id === reply.author.id || isAdmin) && (
                                  <button
                                    onClick={() => handleDeleteComment(reply.id, true, c.id)}
                                    className="flex items-center gap-1 text-[11px] text-muted-foreground hover:text-red-500 transition-colors"
                                    title="删除回复"
                                  >
                                    <Trash2 className="w-3 h-3" />
                                    删除
                                  </button>
                                )}
                              </div>

                              {/* 回复的内联输入 */}
                              {replyingTo?.id === reply.id && (
                                <div className="mt-2 flex gap-2">
                                  <input
                                    value={replyInput}
                                    onChange={(e) => setReplyInput(e.target.value)}
                                    onKeyDown={(e) => {
                                      if (e.key === "Enter" && !e.shiftKey) {
                                        e.preventDefault();
                                        handleReply();
                                      }
                                    }}
                                    placeholder={`回复 ${reply.author.name}...`}
                                    maxLength={500}
                                    autoFocus
                                    className="flex-1 px-3 py-2 rounded-xl bg-white border border-border text-xs focus:outline-none focus:border-primary transition-colors dark:bg-background"
                                  />
                                  <button
                                    onClick={handleReply}
                                    disabled={!replyInput.trim() || submittingReply}
                                    className="px-3 py-2 rounded-xl bg-primary text-primary-foreground text-xs font-medium hover:bg-primary/90 disabled:opacity-40 transition-all flex items-center gap-1"
                                  >
                                    {submittingReply ? (
                                      <Loader2 className="w-3 h-3 animate-spin" />
                                    ) : (
                                      <Send className="w-3 h-3" />
                                    )}
                                  </button>
                                </div>
                              )}

                              {/* 三级回复（回复的回复） */}
                              {reply.replies && reply.replies.length > 0 && (
                                <div className="mt-2 ml-4 pl-3 space-y-1.5 border-l-2 border-l-muted-foreground/15 dark:border-l-border/50">
                                  {reply.replies.map((subReply) => (
                                    <div
                                      key={subReply.id}
                                      className={`bg-muted/40 rounded-lg p-2.5 transition-all dark:bg-muted/20 ${
                                        replyingTo?.id === subReply.id
                                          ? "ring-1 ring-primary/20 border border-primary/30"
                                          : "border border-border/30 dark:border-border/30"
                                      }`}
                                    >
                                      <div className="flex items-center gap-1.5 mb-1">
                                        <div className="w-4 h-4 rounded-full bg-muted flex items-center justify-center text-[8px] font-bold text-muted-foreground flex-shrink-0">
                                          {subReply.author.name?.[0] || "?"}
                                        </div>
                                        <span className="text-[10px] font-medium">{subReply.author.name}</span>
                                        <span className="text-[9px] text-muted-foreground/75 dark:text-muted-foreground/60 ml-auto">
                                          {formatTime(subReply.createdAt)}
                                        </span>
                                      </div>
                                      <p className="text-[12px] ml-[22px] mb-0.5">{subReply.content}</p>
                                      <div className="ml-[22px] flex items-center gap-2">
                                        {user?.id !== subReply.author.id && (
                                          <button
                                            onClick={() => setReplyingTo(
                                              replyingTo?.id === subReply.id
                                                ? null
                                                : { id: subReply.id, name: subReply.author.name }
                                            )}
                                            className={`flex items-center gap-1 text-[10px] transition-colors ${
                                              replyingTo?.id === subReply.id
                                                ? "text-primary font-medium"
                                                : "text-muted-foreground hover:text-primary"
                                            }`}
                                          >
                                            <CornerDownRight className="w-2.5 h-2.5" />
                                            {replyingTo?.id === subReply.id ? "取消" : "回复"}
                                          </button>
                                        )}
                                        {(user?.id === subReply.author.id || isAdmin) && (
                                          <button
                                            onClick={() => handleDeleteComment(subReply.id, true, reply.id)}
                                            className="flex items-center gap-0.5 text-[10px] text-muted-foreground hover:text-red-500 transition-colors"
                                            title="删除回复"
                                          >
                                            <Trash2 className="w-2.5 h-2.5" />
                                            删除
                                          </button>
                                        )}
                                      </div>

                                      {/* 三级回复的内联输入 */}
                                      {replyingTo?.id === subReply.id && (
                                        <div className="mt-2 flex gap-2">
                                          <input
                                            value={replyInput}
                                            onChange={(e) => setReplyInput(e.target.value)}
                                            onKeyDown={(e) => {
                                              if (e.key === "Enter" && !e.shiftKey) {
                                                e.preventDefault();
                                                handleReply();
                                              }
                                            }}
                                            placeholder={`回复 ${subReply.author.name}...`}
                                            maxLength={500}
                                            autoFocus
                                            className="flex-1 px-3 py-1.5 rounded-lg bg-white border border-border text-[11px] focus:outline-none focus:border-primary transition-colors dark:bg-background"
                                          />
                                          <button
                                            onClick={handleReply}
                                            disabled={!replyInput.trim() || submittingReply}
                                            className="px-3 py-1.5 rounded-lg bg-primary text-primary-foreground text-[10px] font-medium hover:bg-primary/90 disabled:opacity-40 transition-all flex items-center gap-1"
                                          >
                                            {submittingReply ? (
                                              <Loader2 className="w-2.5 h-2.5 animate-spin" />
                                            ) : (
                                              <Send className="w-2.5 h-2.5" />
                                            )}
                                          </button>
                                        </div>
                                      )}

                                      {/* 四级回复 */}
                                      {subReply.replies && subReply.replies.length > 0 && (
                                        <div className="mt-1.5 ml-3 pl-2 space-y-1 border-l-2 border-l-muted-foreground/10 dark:border-l-border/40">
                                          {subReply.replies.map((nestedReply) => (
                                            <div
                                              key={nestedReply.id}
                                              className={`bg-muted/30 rounded-lg p-2 transition-all dark:bg-muted/15 border border-border/20 dark:border-border/20`}
                                            >
                                              <div className="flex items-center gap-1 mb-0.5">
                                                <div className="w-3.5 h-3.5 rounded-full bg-muted flex items-center justify-center text-[7px] font-bold text-muted-foreground flex-shrink-0">
                                                  {nestedReply.author.name?.[0] || "?"}
                                                </div>
                                                <span className="text-[9px] font-medium">{nestedReply.author.name}</span>
                                                <span className="text-[8px] text-muted-foreground/75 dark:text-muted-foreground/60 ml-auto">
                                                  {formatTime(nestedReply.createdAt)}
                                                </span>
                                              </div>
                                              <p className="text-[11px] ml-[18px] mb-0.5">{nestedReply.content}</p>
                                              <div className="ml-[18px]">
                                                {(user?.id === nestedReply.author.id || isAdmin) && (
                                                  <button
                                                    onClick={() => handleDeleteComment(nestedReply.id, true, subReply.id)}
                                                    className="flex items-center gap-0.5 text-[9px] text-muted-foreground hover:text-red-500 transition-colors"
                                                    title="删除回复"
                                                  >
                                                    <Trash2 className="w-2 h-2" />
                                                    删除
                                                  </button>
                                                )}
                                              </div>
                                            </div>
                                          ))}
                                        </div>
                                      )}
                                    </div>
                                  ))}
                                </div>
                              )}
                            </div>
                          ))}
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              )}
            </div>
          </>
        )}
      </div>

      {/* 底部评论输入（仅用于新评论） */}
      {!editing && (
        <div className="flex-shrink-0 pt-3 border-t border-border bg-background">
          <div className="flex gap-2">
            <input
              value={commentInput}
              onChange={(e) => setCommentInput(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === "Enter" && !e.shiftKey) {
                  e.preventDefault();
                  handleComment();
                }
              }}
              placeholder="写评论..."
              maxLength={500}
              className="flex-1 px-4 py-2.5 rounded-xl bg-white border border-border text-sm focus:outline-none focus:border-primary transition-colors dark:bg-muted/50"
            />
            <button
              onClick={handleComment}
              disabled={!commentInput.trim() || submittingComment}
              className="p-2.5 rounded-xl bg-primary text-primary-foreground hover:bg-primary/90 disabled:opacity-40 transition-all"
            >
              {submittingComment ? (
                <Loader2 className="w-4 h-4 animate-spin" />
              ) : (
                <Send className="w-4 h-4" />
              )}
            </button>
          </div>
        </div>
      )}

      {/* 图片预览 */}
      {previewImage && (
        <div
          className="fixed inset-0 z-[60] flex items-center justify-center bg-black/80 backdrop-blur-sm p-4"
          onClick={() => setPreviewImage(null)}
        >
          <button
            className="absolute top-4 right-4 p-2 rounded-full bg-white/10 hover:bg-white/20 text-white transition-colors"
            onClick={() => setPreviewImage(null)}
          >
            <X className="w-5 h-5" />
          </button>
          <img
            src={previewImage}
            alt="预览图片"
            className="max-w-full max-h-[90vh] object-contain rounded-xl"
            onClick={(e) => e.stopPropagation()}
          />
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
    </div>
  );
}
