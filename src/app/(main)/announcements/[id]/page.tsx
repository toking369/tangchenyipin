"use client";

import { useState, useEffect } from "react";
import { useParams, useRouter } from "next/navigation";
import { useSession } from "next-auth/react";
import {
  Megaphone,
  Pin,
  Clock,
  User,
  ArrowLeft,
  Building2,
  AlertCircle,
  Newspaper,
  Loader2,
} from "lucide-react";
import Link from "next/link";
import { AnnouncementRecord } from "@/lib/types";

const categoryConfig: Record<string, { label: string; icon: React.ReactNode; color: string }> = {
  committee: { label: "业委会", icon: <Building2 className="w-3.5 h-3.5" />, color: "bg-primary/10 text-primary border-primary/20" },
  property: { label: "物业", icon: <Building2 className="w-3.5 h-3.5" />, color: "bg-blue-500/10 text-blue-400 border-blue-500/20" },
  news: { label: "新闻", icon: <Newspaper className="w-3.5 h-3.5" />, color: "bg-emerald-500/10 text-emerald-400 border-emerald-500/20" },
  urgent: { label: "紧急", icon: <AlertCircle className="w-3.5 h-3.5" />, color: "bg-destructive/10 text-destructive border-destructive/20" },
};

export default function AnnouncementDetailPage() {
  const { id } = useParams();
  const router = useRouter();
  const [announcement, setAnnouncement] = useState<AnnouncementRecord | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch(`/api/announcements?id=${id}`)
      .then((r) => r.json())
      .then((data) => {
        setAnnouncement(data.announcement || null);
        setLoading(false);
      })
      .catch(() => setLoading(false));
  }, [id]);

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <Loader2 className="w-6 h-6 text-primary animate-spin" />
      </div>
    );
  }

  if (!announcement) {
    return (
      <div className="max-w-3xl mx-auto text-center py-16">
        <Megaphone className="w-16 h-16 mx-auto text-muted-foreground/20 mb-4" />
        <p className="text-muted-foreground">公告不存在或已删除</p>
        <Link href="/announcements" className="inline-block mt-4 px-4 py-2 bg-muted rounded-lg text-sm hover:bg-muted/70 transition-colors">
          返回列表
        </Link>
      </div>
    );
  }

  const cat = categoryConfig[announcement.category] || categoryConfig.news;

  return (
    <div className="max-w-3xl mx-auto space-y-6">
      {/* 返回按钮 */}
      <button
        onClick={() => router.back()}
        className="flex items-center gap-2 text-sm text-muted-foreground hover:text-foreground transition-colors"
      >
        <ArrowLeft className="w-4 h-4" />
        返回公告列表
      </button>

      {/* 公告内容 */}
      <div className="bg-card border border-border rounded-2xl overflow-hidden">
        {/* 头部 */}
        <div className="p-6 pb-0">
          <div className="flex items-center gap-2 mb-3">
            {announcement.isPinned && (
              <span className="flex items-center gap-1 px-2 py-0.5 bg-primary/10 rounded text-[10px] text-primary">
                <Pin className="w-3 h-3" /> 置顶
              </span>
            )}
            <span className={`flex items-center gap-1 px-2 py-0.5 rounded text-[10px] font-medium border ${cat.color}`}>
              {cat.icon} {cat.label}
            </span>
          </div>
          <h1 className="text-xl font-bold gold-text">{announcement.title}</h1>
          <div className="flex items-center gap-4 mt-3 pb-4 border-b border-border text-xs text-muted-foreground">
            <span className="flex items-center gap-1">
              <User className="w-3.5 h-3.5" />
              {announcement.creator?.name}
            </span>
            <span className="flex items-center gap-1">
              <Clock className="w-3.5 h-3.5" />
              {new Date(announcement.createdAt).toLocaleString("zh-CN", {
                year: "numeric",
                month: "2-digit",
                day: "2-digit",
                hour: "2-digit",
                minute: "2-digit",
              })}
            </span>
          </div>
        </div>

        {/* 正文 */}
        <div
          className="prose prose-invert max-w-none p-6 text-sm leading-relaxed text-foreground/90 [&_p]:mb-3 [&_strong]:text-primary"
          dangerouslySetInnerHTML={{ __html: announcement.content }}
        />
      </div>
    </div>
  );
}
