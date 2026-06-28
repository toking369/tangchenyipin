"use client";

import { useState, useEffect } from "react";
import { useSession } from "next-auth/react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import {
  BarChart3,
  Clock,
  Users as UsersIcon,
  CheckCircle2,
  Loader2,
  Vote as VoteIcon,
  Plus,
  ChevronRight,
} from "lucide-react";
import toast from "react-hot-toast";

const STATUS_FILTERS = [
  { value: "", label: "全部" },
  { value: "active", label: "进行中" },
  { value: "ended", label: "已结束" },
];

export default function VotesPage() {
  const { data: session } = useSession();
  const router = useRouter();
  const user = session?.user as any;
  const [votes, setVotes] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [statusFilter, setStatusFilter] = useState("");

  useEffect(() => {
    fetchVotes();
  }, []);

  async function fetchVotes() {
    setLoading(true);
    try {
      const res = await fetch("/api/votes");
      const data = await res.json();
      setVotes(data.votes || []);
    } catch {
      toast.error("加载失败");
    } finally {
      setLoading(false);
    }
  }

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

  const filteredVotes = votes.filter((v) => {
    if (!statusFilter) return true;
    const isEnded = new Date(v.endAt) < new Date();
    return statusFilter === "ended" ? isEnded : !isEnded;
  });

  if (!session) return null;

  const userRole = user?.role;

  return (
    <div className="h-[calc(100vh-5rem)] lg:h-[calc(100vh-3rem)] flex flex-col">
      {/* 页面头部 */}
      <div className="flex items-center justify-between mb-4 flex-shrink-0">
        <div>
          <h1 className="text-xl font-bold">社区投票</h1>
          <p className="text-sm text-muted-foreground mt-0.5">
            参与小区事务决策
          </p>
        </div>
        {(userRole === "admin" || userRole === "committee") && (
          <Link
            href="/votes/new"
            className="flex items-center gap-2 px-4 py-2.5 rounded-xl bg-primary text-primary-foreground hover:bg-primary/90 transition-colors text-sm font-medium"
          >
            <Plus className="w-4 h-4" /> 发起投票
          </Link>
        )}
      </div>

      {/* 状态筛选 */}
      <div className="flex flex-wrap gap-2 mb-3 flex-shrink-0">
        {STATUS_FILTERS.map((f) => (
          <button
            key={f.value}
            onClick={() => setStatusFilter(f.value)}
            className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-all ${
              statusFilter === f.value
                ? "bg-primary/10 text-primary"
                : "bg-muted text-muted-foreground hover:text-foreground hover:bg-muted/80"
            }`}
          >
            {f.label}
          </button>
        ))}
      </div>

      {/* 投票列表 - 卡片网格 */}
      <div className="flex-1 overflow-y-auto">
        {loading ? (
          <div className="flex items-center justify-center h-40">
            <Loader2 className="w-6 h-6 animate-spin text-muted-foreground" />
          </div>
        ) : filteredVotes.length === 0 ? (
          <div className="flex flex-col items-center justify-center h-60 text-muted-foreground gap-2">
            <VoteIcon className="w-12 h-12 opacity-30" />
            <p className="text-sm">暂无投票</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-2 gap-3 pb-4">
            {filteredVotes.map((v) => {
              let options: string[] = [];
              try {
                options = typeof v.options === "string" ? JSON.parse(v.options) : v.options;
              } catch {
                options = [];
              }

              const isEnded = new Date(v.endAt) < new Date();
              const totalVotes = v._count?.records || 0;
              const uv = v.userVote;
              const hasVoted = uv !== null && uv !== undefined && (Array.isArray(uv) ? uv.length > 0 : true);
              const optionCounts = v.optionCounts || {};

              return (
                <button
                  key={v.id}
                  onClick={() => router.push(`/votes/${v.id}`)}
                  className="w-full text-left bg-card border border-border rounded-xl overflow-hidden hover:border-primary/30 hover:shadow-md hover:shadow-primary/5 transition-all duration-200 group"
                >
                  {/* 卡片头部 - 渐变背景 */}
                  <div className={`relative h-24 flex flex-col justify-end p-3 ${
                    isEnded
                      ? "bg-gradient-to-br from-muted/60 to-muted/30"
                      : "bg-gradient-to-br from-blue-500/10 via-primary/5 to-purple-500/5"
                  }`}>
                    {/* 状态标签 */}
                    <div className="absolute top-2 left-2 flex items-center gap-1">
                      {hasVoted && (
                        <span className="px-1.5 py-0.5 rounded text-[9px] font-semibold backdrop-blur-md bg-green-500/80 text-white flex items-center gap-0.5">
                          <CheckCircle2 className="w-2.5 h-2.5" />
                          已投
                        </span>
                      )}
                      <span className={`px-1.5 py-0.5 rounded text-[9px] font-semibold backdrop-blur-md ${
                        isEnded ? "bg-black/40 text-white/90" : "bg-blue-500/80 text-white"
                      }`}>
                        {isEnded ? "已结束" : "进行中"}
                      </span>
                    </div>
                    <h3 className="font-semibold text-[13px] leading-snug line-clamp-2 group-hover:text-primary transition-colors relative z-10">
                      {v.title}
                    </h3>
                  </div>

                  {/* 卡片内容 */}
                  <div className="p-3 space-y-2">
                    {/* 描述 */}
                    {v.description && (
                      <p className="text-[11px] text-muted-foreground line-clamp-1 leading-relaxed">
                        {v.description}
                      </p>
                    )}

                    {/* 选项概览 */}
                    <div className="space-y-1">
                      {options.slice(0, 3).map((opt, i) => {
                        const count = optionCounts[i] || 0;
                        const pct = totalVotes > 0 ? Math.round((count / totalVotes) * 100) : 0;
                        return (
                          <div key={i} className="flex items-center gap-2">
                            <span className="text-[10px] text-muted-foreground w-16 truncate">
                              {opt}
                            </span>
                            <div className="flex-1 h-1 rounded-full bg-muted/80 overflow-hidden">
                              <div
                                className={`h-full rounded-full transition-all ${getProgressColor(i)}`}
                                style={{ width: `${Math.max(pct, totalVotes > 0 ? 2 : 0)}%` }}
                              />
                            </div>
                            {totalVotes > 0 && (
                              <span className="text-[9px] text-muted-foreground w-7 text-right tabular-nums">
                                {pct}%
                              </span>
                            )}
                          </div>
                        );
                      })}
                      {options.length > 3 && (
                        <p className="text-[9px] text-muted-foreground/50 pl-16">
                          +{options.length - 3} 个选项
                        </p>
                      )}
                    </div>

                    {/* 底部信息 */}
                    <div className="flex items-center gap-2 pt-1.5 border-t border-border/50 text-[10px] text-muted-foreground">
                      <span className="flex items-center gap-1">
                        <UsersIcon className="w-2.5 h-2.5" />
                        {totalVotes}人参与
                      </span>
                      <span className="flex items-center gap-1 ml-auto">
                        <Clock className="w-2.5 h-2.5" />
                        {isEnded ? "已截止" : `截止 ${new Date(v.endAt).toLocaleDateString("zh-CN", { month: "short", day: "numeric" })}`}
                      </span>
                      <ChevronRight className="w-3 h-3 text-muted-foreground/50 group-hover:text-primary group-hover:translate-x-0.5 transition-all" />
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
