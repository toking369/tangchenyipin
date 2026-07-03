"use client";

import { useState, useEffect, useCallback } from "react";
import { useSession } from "next-auth/react";
import { useRouter } from "next/navigation";
import {
  Plus,
  MessageCircle,
  Clock,
  Loader2,
  FileText,
  ImageIcon,
  Sparkles,
  ArrowRight,
} from "lucide-react";
import { FORUM_CATEGORIES, FORUM_TYPES } from "@/lib/utils";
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

export default function ForumPage() {
  const router = useRouter();
  const { data: session } = useSession();

  const [posts, setPosts] = useState<Post[]>([]);
  const [loading, setLoading] = useState(true);
  const [categoryFilter, setCategoryFilter] = useState("");

  // 加载帖子列表
  const fetchPosts = useCallback(async (category?: string) => {
    try {
      setLoading(true);
      const params = category ? `?category=${category}` : "";
      const res = await fetch(`/api/forum/posts${params}`);
      if (res.ok) {
        const data = await res.json();
        setPosts(data.posts);
      }
    } catch {
      toast.error("加载帖子失败");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchPosts(categoryFilter);
  }, [fetchPosts, categoryFilter]);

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

  return (
    <div className="h-[calc(100vh-5rem)] lg:h-[calc(100vh-3rem)] flex flex-col">
      {/* 页面头部 */}
      <div className="flex items-center justify-between mb-4 flex-shrink-0">
        <div>
          <h1 className="text-xl font-bold">社区贴吧</h1>
          <p className="text-sm text-muted-foreground mt-0.5">
            邻居交流，畅所欲言
          </p>
        </div>
        <button
          onClick={() => router.push("/forum/create")}
          className="flex items-center gap-2 px-4 py-2.5 rounded-xl bg-primary text-primary-foreground hover:bg-primary/90 transition-colors text-sm font-medium"
        >
          <Plus className="w-4 h-4" />
          发布帖子
        </button>
      </div>

      {/* 提建议横幅 */}
      <button
        onClick={() =>
          router.push("/forum/create?type=suggestion&category=feedback")
        }
        className="group relative w-full mb-4 flex-shrink-0 overflow-hidden rounded-2xl border border-primary/20 bg-gradient-to-r from-primary/12 via-primary/6 to-transparent px-5 py-4 text-left hover:border-primary/40 hover:from-primary/18 transition-all"
      >
        <div className="flex items-center gap-4">
          <div className="w-10 h-10 rounded-xl bg-primary/15 border border-primary/25 flex items-center justify-center flex-shrink-0 group-hover:scale-105 transition-transform">
            <Sparkles className="w-5 h-5 text-primary" />
          </div>
          <div className="flex-1 min-w-0">
            <p className="font-semibold text-sm gold-text">提建议 / 提需求</p>
            <p className="text-xs text-muted-foreground mt-0.5 line-clamp-1">
              为社区平台出谋划策，您的每一条建议都会被认真对待
            </p>
          </div>
          <span className="hidden sm:inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-primary text-primary-foreground text-xs font-medium group-hover:gap-1.5 transition-all flex-shrink-0">
            立即提建议
            <ArrowRight className="w-3.5 h-3.5" />
          </span>
          <ArrowRight className="sm:hidden w-4 h-4 text-primary flex-shrink-0" />
        </div>
      </button>

      {/* 分类筛选 */}
      <div className="flex flex-wrap gap-2 mb-3 flex-shrink-0">
        <button
          onClick={() => setCategoryFilter("")}
          className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-all ${
            !categoryFilter
              ? "bg-primary/10 text-primary"
              : "bg-muted text-muted-foreground hover:text-foreground hover:bg-muted/80"
          }`}
        >
          全部
        </button>
        {FORUM_CATEGORIES.map((c) => (
          <button
            key={c.value}
            onClick={() =>
              setCategoryFilter(categoryFilter === c.value ? "" : c.value)
            }
            className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-all ${
              categoryFilter === c.value
                ? "bg-primary/10 text-primary"
                : "bg-muted text-muted-foreground hover:text-foreground hover:bg-muted/80"
            }`}
          >
            {c.label}
          </button>
        ))}
      </div>

      {/* 帖子列表 - 卡片网格 */}      <div className="flex-1 overflow-y-auto">
        {loading ? (
          <div className="flex items-center justify-center h-40">
            <Loader2 className="w-6 h-6 animate-spin text-muted-foreground" />
          </div>
        ) : posts.length === 0 ? (
          <div className="flex flex-col items-center justify-center h-60 text-muted-foreground gap-2">
            <FileText className="w-12 h-12 opacity-30" />
            <p className="text-sm">暂无帖子，来发布第一条吧</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-2 gap-3 pb-4">
            {posts.map((post) => {
              const images = parseImages(post.images);
              const typeInfo = FORUM_TYPES.find((t) => t.value === post.type);
              const catInfo = FORUM_CATEGORIES.find((c) => c.value === post.category);

              return (
                <button
                  key={post.id}
                  onClick={() => router.push(`/forum/${post.id}`)}
                  className="w-full text-left bg-card border border-border rounded-xl overflow-hidden hover:border-primary/30 hover:shadow-md hover:shadow-primary/5 transition-all duration-200 group"
                >
                  {/* 封面图 */}
                  <div className="relative h-40 bg-gradient-to-br from-muted/60 to-muted/30 overflow-hidden flex items-center justify-center">
                    {images.length > 0 ? (
                      <img
                        src={images[0]}
                        alt={post.title}
                        className="w-full h-full object-contain group-hover:scale-105 transition-transform duration-500"
                      />
                    ) : (
                      <div className="absolute inset-0 flex items-center justify-center">
                        <ImageIcon className="w-8 h-8 text-muted-foreground/25" />
                      </div>
                    )}
                    {/* 类型标签 */}
                    <div className="absolute top-2 left-2 flex items-center gap-1">
                      <span className={`px-1.5 py-0.5 rounded text-[9px] font-semibold backdrop-blur-md ${
                        post.type === "discussion" ? "bg-blue-500/80 text-white" :
                        post.type === "help" ? "bg-amber-500/80 text-white" :
                        post.type === "share" ? "bg-green-500/80 text-white" :
                        post.type === "activity" ? "bg-purple-500/80 text-white" :
                        "bg-rose-500/80 text-white"
                      }`}>
                        {typeInfo?.label || post.type}
                      </span>
                      <span className="px-1.5 py-0.5 rounded text-[9px] font-medium backdrop-blur-md bg-black/40 text-white/90">
                        {catInfo?.label || post.category}
                      </span>
                    </div>
                    {/* 图片计数 */}
                    {images.length > 1 && (
                      <div className="absolute bottom-1.5 right-1.5 px-1.5 py-0.5 rounded text-[9px] font-medium backdrop-blur-md bg-black/40 text-white/90 flex items-center gap-0.5">
                        <ImageIcon className="w-2.5 h-2.5" />
                        {images.length}
                      </div>
                    )}
                  </div>

                  {/* 卡片内容 */}
                  <div className="p-3 space-y-1.5">
                    <h3 className="font-semibold text-[13px] leading-snug line-clamp-1 group-hover:text-primary transition-colors">
                      {post.title}
                    </h3>
                    <p className="text-[11px] text-muted-foreground line-clamp-1 leading-relaxed">
                      {post.content}
                    </p>
                    <div className="flex items-center gap-2 pt-1.5 border-t border-border/50 text-[10px] text-muted-foreground">
                      <div className="flex items-center gap-1">
                        <div className="w-4 h-4 rounded-full bg-primary/10 flex items-center justify-center text-[9px] font-bold text-primary flex-shrink-0">
                          {post.author.name?.[0] || "?"}
                        </div>
                        <span className="font-medium text-foreground/70">{post.author.name}</span>
                      </div>
                      <span className="flex items-center gap-0.5 ml-auto">
                        <Clock className="w-2.5 h-2.5" />
                        {formatTime(post.createdAt)}
                      </span>
                      <span className="flex items-center gap-0.5">
                        <MessageCircle className="w-2.5 h-2.5" />
                        {post._count.comments}
                      </span>
                    </div>
                  </div>
                </button>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
