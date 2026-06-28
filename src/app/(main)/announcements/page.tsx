"use client";

import { useState, useEffect } from "react";
import { useSession } from "next-auth/react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import {
  Megaphone,
  Pin,
  Clock,
  User,
  ChevronRight,
  AlertCircle,
  Newspaper,
  Building2,
  Loader2,
  Plus,
} from "lucide-react";
import { AnnouncementRecord } from "@/lib/types";

const categoryConfig: Record<string, { label: string; icon: React.ReactNode }> = {
  committee: { label: "业委会", icon: <Building2 className="w-3.5 h-3.5" /> },
  property: { label: "物业", icon: <Building2 className="w-3.5 h-3.5" /> },
  news: { label: "新闻", icon: <Newspaper className="w-3.5 h-3.5" /> },
  urgent: { label: "紧急", icon: <AlertCircle className="w-3.5 h-3.5" /> },
};

export default function AnnouncementsPage() {
  const { data: session } = useSession();
  const router = useRouter();
  const [announcements, setAnnouncements] = useState<AnnouncementRecord[]>([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState("all");

  const userRole = (session?.user as any)?.role;

  useEffect(() => {
    const params = new URLSearchParams();
    if (filter !== "all") params.set("category", filter);

    fetch(`/api/announcements?${params}`)
      .then((r) => r.json())
      .then((data) => {
        setAnnouncements(data.announcements || []);
        setLoading(false);
      })
      .catch(() => setLoading(false));
  }, [filter]);

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <Loader2 className="w-6 h-6 text-primary animate-spin" />
      </div>
    );
  }

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold gold-text">社区公告</h1>
          <p className="text-sm text-muted-foreground mt-1">业委会通知 · 物业公告 · 社区新闻</p>
        </div>
        {(userRole === "admin" || userRole === "committee") && (
          <Link
            href="/announcements/new"
            className="flex items-center gap-2 px-4 py-2.5 bg-primary text-primary-foreground rounded-xl text-sm font-medium hover:bg-primary/90 transition-all"
          >
            <Plus className="w-4 h-4" /> 发布公告
          </Link>
        )}
      </div>

      {/* 分类筛选 */}
      <div className="flex flex-wrap gap-2">
        <button
          onClick={() => setFilter("all")}
          className={`px-3 py-1.5 rounded-lg text-xs ${filter === "all" ? "bg-primary/10 text-primary" : "bg-muted text-muted-foreground"}`}
        >全部</button>
        {Object.entries(categoryConfig).map(([key, val]) => (
          <button
            key={key}
            onClick={() => setFilter(key)}
            className={`px-3 py-1.5 rounded-lg text-xs flex items-center gap-1 ${filter === key ? "bg-primary/10 text-primary" : "bg-muted text-muted-foreground"}`}
          >
            {val.icon} {val.label}
          </button>
        ))}
      </div>

      {announcements.length === 0 ? (
        <div className="text-center py-16 text-muted-foreground">
          <Megaphone className="w-12 h-12 mx-auto opacity-20 mb-3" />
          <p className="text-sm">暂无公告</p>
        </div>
      ) : (
        <div className="space-y-3">
          {announcements.map((a) => (
            <div
              key={a.id}
              onClick={() => router.push(`/announcements/${a.id}`)}
              className={`bg-card border rounded-xl p-4 md:p-5 card-hover cursor-pointer ${
                a.isPinned ? "border-primary/20 bg-primary/5" : "border-border"
              } ${a.category === "urgent" ? "border-destructive/20" : ""}`}
            >
              <div className="flex items-start gap-3">
                <div className={`w-10 h-10 rounded-xl flex items-center justify-center flex-shrink-0 ${
                  a.category === "urgent" ? "bg-destructive/10" : "bg-primary/10"
                }`}>
                  {a.category === "urgent" ? (
                    <AlertCircle className="w-5 h-5 text-destructive" />
                  ) : (
                    <Megaphone className="w-5 h-5 text-primary" />
                  )}
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 mb-1">
                    {a.isPinned && (
                      <span className="flex items-center gap-1 px-1.5 py-0.5 bg-primary/10 rounded text-[10px] text-primary">
                        <Pin className="w-3 h-3" /> 置顶
                      </span>
                    )}
                    <span className={`px-1.5 py-0.5 rounded text-[10px] font-medium ${
                      a.category === "urgent"
                        ? "bg-destructive/10 text-destructive"
                        : "bg-muted text-muted-foreground"
                    }`}>
                      {categoryConfig[a.category]?.label || a.category}
                    </span>
                  </div>
                  <h3 className="font-semibold text-sm">{a.title}</h3>
                  <p className="text-xs text-muted-foreground mt-1.5 line-clamp-2">
                    {a.content.replace(/<[^>]*>/g, "")}
                  </p>
                  <div className="flex items-center gap-3 mt-3 text-[10px] text-muted-foreground/70">
                    <span className="flex items-center gap-1">
                      <Clock className="w-3 h-3" />
                      {new Date(a.createdAt).toLocaleDateString("zh-CN")}
                    </span>
                    <span className="flex items-center gap-1">
                      <User className="w-3 h-3" />
                      {a.creator?.name}
                    </span>
                  </div>
                </div>
                <ChevronRight className="w-4 h-4 text-muted-foreground/30 flex-shrink-0 mt-2" />
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
