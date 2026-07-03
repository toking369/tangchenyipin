"use client";

import { useState, useEffect } from "react";
import { useSession } from "next-auth/react";
import { useRouter } from "next/navigation";
import {
  CalendarDays,
  MapPin,
  Users,
  Plus,
  Clock,
  Loader2,
  CheckCircle2,
  XCircle,
  Sparkles,
} from "lucide-react";
import toast from "react-hot-toast";

interface ActivityListItem {
  id: string;
  title: string;
  description: string;
  startAt: string;
  endAt?: string | null;
  location?: string | null;
  maxAttendees?: number | null;
  fee?: number | null;
  status: "open" | "closed" | "cancelled";
  createdAt: string;
  creator: { id: string; name: string; roomNumber?: string };
  _count: { signups: number };
}

const STATUS_MAP: Record<string, { label: string; classes: string }> = {
  open: { label: "报名中", classes: "bg-emerald-500/10 text-emerald-500" },
  closed: { label: "已截止", classes: "bg-muted text-muted-foreground" },
  cancelled: { label: "已取消", classes: "bg-destructive/10 text-destructive" },
};

function formatDateTime(iso: string) {
  const d = new Date(iso);
  return `${d.toLocaleDateString("zh-CN", { month: "2-digit", day: "2-digit", weekday: "short" })} ${d.toLocaleTimeString("zh-CN", { hour: "2-digit", minute: "2-digit" })}`;
}

export default function ActivitiesPage() {
  const router = useRouter();
  const { data: session } = useSession();
  const [activities, setActivities] = useState<ActivityListItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState<"all" | "open" | "closed">("all");

  useEffect(() => {
    fetch("/api/activities")
      .then((r) => r.json())
      .then((data) => {
        setActivities(data.activities || []);
        setLoading(false);
      })
      .catch(() => setLoading(false));
  }, []);

  const filtered = activities.filter((a) => {
    if (filter === "all") return true;
    if (filter === "closed") return a.status !== "open";
    return a.status === "open";
  });

  return (
    <div className="h-[calc(100vh-5rem)] lg:h-[calc(100vh-3rem)] flex flex-col">
      <div className="flex items-center justify-between mb-4 flex-shrink-0">
        <div>
          <h1 className="text-xl font-bold flex items-center gap-2">
            <Sparkles className="w-5 h-5 text-primary" />
            小区活动
          </h1>
          <p className="text-sm text-muted-foreground mt-0.5">
            发现并参加邻居组织的小区活动
          </p>
        </div>
        <button
          onClick={() => router.push("/activities/create")}
          className="flex items-center gap-2 px-4 py-2.5 rounded-xl bg-primary text-primary-foreground hover:bg-primary/90 transition-colors text-sm font-medium"
        >
          <Plus className="w-4 h-4" />
          发布活动
        </button>
      </div>

      {/* 状态筛选 */}
      <div className="flex flex-wrap gap-2 mb-3 flex-shrink-0">
        {[
          { value: "all", label: "全部" },
          { value: "open", label: "报名中" },
          { value: "closed", label: "已截止/取消" },
        ].map((f) => (
          <button
            key={f.value}
            onClick={() => setFilter(f.value as any)}
            className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-all ${
              filter === f.value
                ? "bg-primary/10 text-primary"
                : "bg-muted text-muted-foreground hover:text-foreground hover:bg-muted/80"
            }`}
          >
            {f.label}
          </button>
        ))}
      </div>

      <div className="flex-1 overflow-y-auto">
        {loading ? (
          <div className="flex items-center justify-center h-40">
            <Loader2 className="w-6 h-6 animate-spin text-muted-foreground" />
          </div>
        ) : filtered.length === 0 ? (
          <div className="flex flex-col items-center justify-center h-60 text-muted-foreground gap-2">
            <CalendarDays className="w-12 h-12 opacity-30" />
            <p className="text-sm">暂无活动，来发起第一个吧</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3 pb-4">
            {filtered.map((a) => {
              const status = STATUS_MAP[a.status] || STATUS_MAP.open;
              const signedUp = a._count.signups;
              const max = a.maxAttendees;
              const isFull = max != null && signedUp >= max;
              const isPast = new Date(a.startAt) < new Date();
              return (
                <button
                  key={a.id}
                  onClick={() => router.push(`/activities/${a.id}`)}
                  className="text-left bg-card border border-border rounded-xl overflow-hidden hover:border-primary/30 hover:shadow-md hover:shadow-primary/5 transition-all"
                >
                  {/* 顶部状态条 */}
                  <div className="px-4 py-3 bg-gradient-to-r from-primary/8 to-transparent border-b border-border">
                    <div className="flex items-center gap-2">
                      <span className={`px-2 py-0.5 rounded text-[10px] font-semibold ${status.classes}`}>
                        {status.label}
                      </span>
                      {isFull && (
                        <span className="px-2 py-0.5 rounded text-[10px] font-medium bg-amber-500/10 text-amber-500">
                          已满员
                        </span>
                      )}
                      {isPast && a.status === "open" && (
                        <span className="px-2 py-0.5 rounded text-[10px] font-medium bg-muted text-muted-foreground">
                          已过时
                        </span>
                      )}
                    </div>
                    <h3 className="font-semibold text-sm mt-2 line-clamp-1">{a.title}</h3>
                  </div>

                  <div className="p-4 space-y-2">
                    <div className="flex items-center gap-1.5 text-xs text-muted-foreground">
                      <Clock className="w-3.5 h-3.5 flex-shrink-0 text-primary" />
                      <span className="truncate">{formatDateTime(a.startAt)}</span>
                    </div>
                    {a.location && (
                      <div className="flex items-center gap-1.5 text-xs text-muted-foreground">
                        <MapPin className="w-3.5 h-3.5 flex-shrink-0 text-primary" />
                        <span className="truncate">{a.location}</span>
                      </div>
                    )}
                    <p className="text-xs text-muted-foreground line-clamp-2 leading-relaxed">
                      {a.description}
                    </p>

                    <div className="flex items-center justify-between pt-2 mt-2 border-t border-border text-[11px]">
                      <span className="flex items-center gap-1 text-muted-foreground">
                        <Users className="w-3 h-3" />
                        <span className="font-medium text-foreground">
                          {signedUp}
                        </span>
                        {max != null && <span> / {max}</span>}
                        <span>人接龙</span>
                      </span>
                      {a.fee != null && a.fee > 0 && (
                        <span className="text-amber-500 font-medium">¥{a.fee}</span>
                      )}
                    </div>

                    <div className="text-[10px] text-muted-foreground/60">
                      @{a.creator.name}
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
