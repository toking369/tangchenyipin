"use client";

import { useState, useEffect, useCallback } from "react";
import { useSession } from "next-auth/react";
import { useParams, useRouter } from "next/navigation";
import {
  ArrowLeft,
  Clock,
  Users as UsersIcon,
  CheckCircle2,
  Loader2,
  Send,
  AlertTriangle,
  BarChart3,
  Calendar,
  Shield,
  Pencil,
  Trash2,
  MoreHorizontal,
} from "lucide-react";
import toast from "react-hot-toast";

export default function VoteDetailPage() {
  const params = useParams();
  const router = useRouter();
  const { data: session } = useSession();
  const user = session?.user as any;
  const voteId = params.id as string;

  const [vote, setVote] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [selectedOptions, setSelectedOptions] = useState<number[]>([]);
  const [confirmModal, setConfirmModal] = useState(false);
  const [deleteModal, setDeleteModal] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const [showMenu, setShowMenu] = useState(false);

  const fetchVote = useCallback(async () => {
    setLoading(true);
    try {
      const res = await fetch(`/api/votes/${voteId}`);
      if (res.ok) {
        const data = await res.json();
        setVote(data.vote);
        const uv = data.vote.userVote;
        if (uv !== null && uv !== undefined) {
          setSelectedOptions(Array.isArray(uv) ? uv : [uv]);
        }
      } else {
        toast.error("投票不存在");
        router.push("/votes");
      }
    } catch {
      toast.error("加载失败");
    } finally {
      setLoading(false);
    }
  }, [voteId, router]);

  useEffect(() => {
    if (session) fetchVote();
  }, [session, fetchVote]);

  async function handleSubmitVote() {
    if (selectedOptions.length === 0) return;
    setSubmitting(true);
    setConfirmModal(false);

    try {
      const res = await fetch("/api/votes", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ voteId, options: selectedOptions }),
      });
      const data = await res.json();
      if (data.message === "success") {
        toast.success("投票成功");
        fetchVote();
      } else {
        toast.error(data.message || "投票失败");
      }
    } catch {
      toast.error("投票失败");
    } finally {
      setSubmitting(false);
    }
  }

  async function handleDelete() {
    setDeleting(true);
    try {
      const res = await fetch(`/api/votes/${voteId}`, { method: "DELETE" });
      const data = await res.json();
      if (data.message === "删除成功") {
        toast.success("投票已删除");
        router.push("/votes");
      } else {
        toast.error(data.message || "删除失败");
      }
    } catch {
      toast.error("删除失败");
    } finally {
      setDeleting(false);
      setDeleteModal(false);
    }
  }

  if (!session || loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <Loader2 className="w-6 h-6 text-primary animate-spin" />
      </div>
    );
  }

  if (!vote) {
    return (
      <div className="flex flex-col items-center justify-center h-64 text-muted-foreground gap-2">
        <p className="text-sm">投票不存在</p>
        <button onClick={() => router.push("/votes")} className="text-sm text-primary hover:underline">返回投票列表</button>
      </div>
    );
  }

  let options: string[] = [];
  try {
    options = typeof vote.options === "string" ? JSON.parse(vote.options) : vote.options;
  } catch {
    options = [];
  }

  const isEnded = new Date(vote.endAt) < new Date();
  const totalVotes = vote._count?.records || 0;
  const hasVoted = vote.userVote !== null && vote.userVote !== undefined && (Array.isArray(vote.userVote) ? vote.userVote.length > 0 : true);
  const canVote = !isEnded && !hasVoted;
  const showResults = hasVoted || isEnded;
  const isMulti = vote.type === "multiple";
  const isOwner = vote.createdBy === user?.id || user?.role === "admin";
  const totalVoteRecords = vote._count?.records || 0;
  const canEdit = isOwner && totalVoteRecords === 0;
  const optionCounts: Record<number, number> = vote.optionCounts || {};

  const typeLabel: Record<string, string> = {
    single: "单选投票",
    multiple: "多选投票",
    score: "评分投票",
  };
  const permLabel: Record<string, string> = {
    all: "全体居民",
    building: "仅楼栋",
    committee: "仅业委会",
  };

  return (
    <div>
      {/* 顶部导航 */}
      <button
        onClick={() => router.push("/votes")}
        className="flex items-center gap-2 text-sm text-muted-foreground hover:text-foreground mb-6 transition-colors group w-fit"
      >
        <ArrowLeft className="w-4 h-4 group-hover:-translate-x-0.5 transition-transform" />
        返回投票列表
      </button>

      {/* 主内容区 */}
      <div className="max-w-2xl mx-auto">
        {/* 投票头部卡片 */}
        <div className="bg-card border border-border rounded-2xl p-6 mb-6">
        {/* 状态标签 + 操作 */}
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center gap-2">
            <span className={`px-2.5 py-1 rounded-lg text-[11px] font-medium ${
              isEnded
                ? "bg-muted text-muted-foreground"
                : "bg-emerald-500/10 text-emerald-600 dark:text-emerald-400"
            }`}>
              {isEnded ? "已结束" : "进行中"}
            </span>
            <span className="px-2.5 py-1 rounded-lg bg-primary/10 text-primary text-[11px] font-medium">
              {typeLabel[vote.type] || vote.type}
            </span>
            <span className="px-2.5 py-1 rounded-lg bg-muted text-muted-foreground text-[11px] font-medium">
              {permLabel[vote.permissions] || vote.permissions}
            </span>
          </div>

          {/* 创建者操作菜单 */}
          {isOwner && (
            <div className="relative">
              <button
                onClick={() => setShowMenu(!showMenu)}
                className="p-1.5 rounded-lg hover:bg-muted text-muted-foreground hover:text-foreground transition-colors"
              >
                <MoreHorizontal className="w-4 h-4" />
              </button>

              {showMenu && (
                <>
                  <div className="fixed inset-0 z-10" onClick={() => setShowMenu(false)} />
                  <div className="absolute right-0 top-full mt-1 w-36 bg-card border border-border rounded-xl shadow-xl z-20 overflow-hidden animate-in zoom-in-95 duration-150">
                    {canEdit && (
                      <button
                        onClick={() => {
                          setShowMenu(false);
                          router.push(`/votes/${voteId}/edit`);
                        }}
                        className="w-full flex items-center gap-2 px-3 py-2.5 text-xs hover:bg-muted/50 transition-colors"
                      >
                        <Pencil className="w-3.5 h-3.5" />
                        编辑投票
                      </button>
                    )}
                    <button
                      onClick={() => {
                        setShowMenu(false);
                        setDeleteModal(true);
                      }}
                      className="w-full flex items-center gap-2 px-3 py-2.5 text-xs text-destructive hover:bg-destructive/5 transition-colors"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                      删除投票
                    </button>
                  </div>
                </>
              )}
            </div>
          )}
        </div>

        {/* 标题与描述 */}
        <h1 className="text-xl font-bold mb-2">{vote.title}</h1>
        {vote.description && (
          <p className="text-sm text-muted-foreground leading-relaxed mb-4">{vote.description}</p>
        )}

        {/* 元信息 */}
        <div className="flex flex-wrap items-center gap-4 text-xs text-muted-foreground">
          <span className="flex items-center gap-1.5">
            <UsersIcon className="w-3.5 h-3.5" />
            {totalVotes} 人已参与
          </span>
          <span className="flex items-center gap-1.5">
            <Calendar className="w-3.5 h-3.5" />
            截止 {new Date(vote.endAt).toLocaleString("zh-CN", {
              month: "long", day: "numeric", hour: "2-digit", minute: "2-digit",
            })}
          </span>
          {hasVoted && (
            <span className="flex items-center gap-1.5 text-primary font-medium">
              <CheckCircle2 className="w-3.5 h-3.5" />
              已投票
            </span>
          )}
        </div>
      </div>

      {/* 投票选项区 */}
      <div className="bg-card border border-border rounded-2xl p-6 mb-6">
        <h2 className="text-sm font-semibold mb-4 flex items-center gap-2">
          <BarChart3 className="w-4 h-4 text-primary" />
          {canVote ? "请选择你的投票选项" : "投票结果"}
        </h2>

        <div className="space-y-3">
          {options.map((opt, i) => {
            const count = optionCounts[i] || 0;
            const pct = totalVotes > 0 ? Math.round((count / totalVotes) * 100) : 0;
            const isSelected = selectedOptions.includes(i);

            return (
              <div key={i}>
                <button
                  onClick={() => {
                    if (!canVote) return;
                    if (isMulti) {
                      setSelectedOptions((prev) =>
                        prev.includes(i) ? prev.filter((o) => o !== i) : [...prev, i]
                      );
                    } else {
                      setSelectedOptions((prev) => prev.includes(i) ? [] : [i]);
                    }
                  }}
                  disabled={!canVote}
                  className={`w-full text-left rounded-xl border-2 transition-all duration-200 ${
                    canVote
                      ? isSelected
                        ? "border-primary bg-primary/5 shadow-sm shadow-primary/10"
                        : "border-border hover:border-primary/30 hover:bg-muted/30 cursor-pointer"
                      : isSelected
                        ? "border-primary/50 bg-primary/5"
                        : "border-border bg-muted/20 cursor-default"
                  }`}
                >
                  <div className="flex items-center gap-3 px-4 py-3">
                    {/* 选项指示器 */}
                    <div className={`w-5 h-5 rounded-full border-2 flex items-center justify-center flex-shrink-0 transition-all ${
                      isSelected
                        ? "border-primary bg-primary text-primary-foreground"
                        : canVote
                          ? "border-muted-foreground/30 group-hover:border-primary/50"
                          : "border-muted-foreground/20"
                    }`}>
                      {isSelected && (
                        canVote
                          ? <div className="w-2.5 h-2.5 rounded-full bg-primary-foreground" />
                          : <CheckCircle2 className="w-3.5 h-3.5" />
                      )}
                    </div>

                    {/* 选项文字 */}
                    <span className={`text-sm flex-1 ${
                      isSelected ? "font-semibold text-foreground" : "text-foreground/80"
                    }`}>
                      {opt}
                    </span>

                    {/* 结果统计 */}
                    {showResults && (
                      <span className="text-xs text-muted-foreground tabular-nums ml-auto">
                        {count} 票 · {pct}%
                      </span>
                    )}
                  </div>

                  {/* 进度条 */}
                  {showResults && (
                    <div className="h-1 bg-muted rounded-full mx-4 mb-3 overflow-hidden">
                      <div
                        className={`h-full rounded-full transition-all duration-700 ${
                          isSelected ? "bg-primary" : "bg-muted-foreground/30"
                        }`}
                        style={{ width: `${pct}%` }}
                      />
                    </div>
                  )}

                  {/* 已选未投的空隙 */}
                  {canVote && !showResults && (
                    <div className="pb-1" />
                  )}
                </button>
              </div>
            );
          })}
        </div>

        {/* 投票按钮 */}
        {canVote && selectedOptions.length > 0 && (
          <button
            onClick={() => setConfirmModal(true)}
            disabled={submitting}
            className="mt-6 w-full py-3 rounded-xl bg-primary text-primary-foreground text-sm font-semibold hover:bg-primary/90 disabled:opacity-50 transition-all flex items-center justify-center gap-2 shadow-sm shadow-primary/20"
          >
            {submitting ? (
              <Loader2 className="w-4 h-4 animate-spin" />
            ) : (
              <Send className="w-4 h-4" />
            )}
            {submitting ? "投票中..." : selectedOptions.length > 1 ? `提交投票 (${selectedOptions.length}项)` : "提交投票"}
          </button>
        )}

        {/* 未选择时提示 */}
        {canVote && selectedOptions.length === 0 && (
          <p className="mt-6 text-center text-xs text-muted-foreground">
            {isMulti ? "请选择至少一个选项，再点击投票按钮" : "请先选择一个选项，再点击投票按钮"}
          </p>
        )}

        {/* 已投票提示 */}
        {hasVoted && (
          <div className="mt-6 flex items-center justify-center gap-2 text-xs text-primary bg-primary/5 rounded-xl py-2.5">
            <Shield className="w-3.5 h-3.5" />
            投票已完成，结果不可修改
          </div>
        )}

        {/* 已结束提示 */}
        {isEnded && !hasVoted && (
          <div className="mt-6 flex items-center justify-center gap-2 text-xs text-muted-foreground bg-muted/50 rounded-xl py-2.5">
            <Clock className="w-3.5 h-3.5" />
            该投票已截止
          </div>
        )}
      </div>

      {/* 确认弹窗 */}
      {confirmModal && (
        <div
          className="fixed inset-0 z-50 bg-black/50 flex items-center justify-center p-4"
          onClick={() => setConfirmModal(false)}
        >
          <div
            className="bg-card border border-border rounded-2xl w-full max-w-sm shadow-2xl animate-in zoom-in-95 duration-200"
            onClick={(e) => e.stopPropagation()}
          >
            {/* 图标区 */}
            <div className="px-6 pt-6 pb-3 flex flex-col items-center text-center">
              <div className="w-14 h-14 rounded-full bg-amber-500/10 flex items-center justify-center mb-4">
                <AlertTriangle className="w-7 h-7 text-amber-500" />
              </div>
              <h3 className="text-lg font-bold mb-1">确认投票</h3>
              <p className="text-sm text-muted-foreground mb-3">
                {isMulti ? (
                  <>你选择了 <span className="font-semibold text-foreground">{selectedOptions.length} 个选项</span></>
                ) : (
                  <>你选择了 <span className="font-semibold text-foreground">"{options[selectedOptions[0]]}"</span></>
                )}
              </p>
              {isMulti && (
                <div className="flex flex-wrap gap-1 mb-3">
                  {selectedOptions.map((idx) => (
                    <span key={idx} className="px-2 py-0.5 bg-primary/10 text-primary rounded-md text-xs">
                      {options[idx]}
                    </span>
                  ))}
                </div>
              )}
              <div className="bg-amber-500/5 border border-amber-500/20 rounded-xl px-4 py-3 w-full">
                <p className="text-xs text-amber-600 dark:text-amber-400 font-medium">
                  投票提交后将<b>无法修改或撤销</b>，请确认你的选择。
                </p>
              </div>
            </div>

            {/* 按钮 */}
            <div className="px-6 pb-6 pt-4 flex gap-3">
              <button
                onClick={() => setConfirmModal(false)}
                className="flex-1 px-4 py-2.5 bg-muted rounded-xl text-sm font-medium hover:bg-muted/80 transition-colors"
              >
                再想想
              </button>
              <button
                onClick={handleSubmitVote}
                disabled={submitting}
                className="flex-1 px-4 py-2.5 rounded-xl text-sm font-medium text-white bg-primary hover:bg-primary/90 transition-colors disabled:opacity-50 flex items-center justify-center gap-1.5"
              >
                {submitting ? (
                  <Loader2 className="w-4 h-4 animate-spin" />
                ) : (
                  <CheckCircle2 className="w-4 h-4" />
                )}
                确认投票
              </button>
            </div>
          </div>
        </div>
      )}

      {/* 删除确认弹窗 */}
      {deleteModal && (
        <div
          className="fixed inset-0 z-50 bg-black/50 flex items-center justify-center p-4"
          onClick={() => setDeleteModal(false)}
        >
          <div
            className="bg-card border border-border rounded-2xl w-full max-w-sm shadow-2xl animate-in zoom-in-95 duration-200"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="px-6 pt-6 pb-3 flex flex-col items-center text-center">
              <div className="w-14 h-14 rounded-full bg-destructive/10 flex items-center justify-center mb-4">
                <Trash2 className="w-7 h-7 text-destructive" />
              </div>
              <h3 className="text-lg font-bold mb-1">删除投票</h3>
              <p className="text-sm text-muted-foreground mb-3">
                确定要删除 <span className="font-semibold text-foreground">"{vote.title}"</span> 吗？
              </p>
              <div className="bg-destructive/5 border border-destructive/20 rounded-xl px-4 py-3 w-full">
                <p className="text-xs text-destructive/80 dark:text-destructive/90 font-medium">
                  <b>此操作不可撤销</b>，所有投票记录将一并删除。
                </p>
              </div>
            </div>

            <div className="px-6 pb-6 pt-4 flex gap-3">
              <button
                onClick={() => setDeleteModal(false)}
                className="flex-1 px-4 py-2.5 bg-muted rounded-xl text-sm font-medium hover:bg-muted/80 transition-colors"
              >
                取消
              </button>
              <button
                onClick={handleDelete}
                disabled={deleting}
                className="flex-1 px-4 py-2.5 rounded-xl text-sm font-medium text-white bg-destructive hover:bg-destructive/90 transition-colors disabled:opacity-50 flex items-center justify-center gap-1.5"
              >
                {deleting ? (
                  <Loader2 className="w-4 h-4 animate-spin" />
                ) : (
                  <Trash2 className="w-4 h-4" />
                )}
                确认删除
              </button>
            </div>
          </div>
        </div>
      )}
      </div>
    </div>
  );
}
