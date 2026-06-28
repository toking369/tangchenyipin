"use client";

import { useState, useEffect } from "react";
import { Dialog } from "@/components/ui/dialog";
import {
  Hash,
  Users,
  Copy,
  Check,
  Crown,
  Shield,
  Circle,
  Link2,
  Loader2,
} from "lucide-react";
import toast from "react-hot-toast";

interface MemberInfo {
  id: string;
  role: string;
  joinedAt: string;
  user: {
    id: string;
    name: string;
    roomNumber: string;
    avatar: string | null;
  };
}

interface OnlineUser {
  socketId: string;
  userId: string;
  userName: string;
  roomNumber: string;
}

interface GroupInfoDialogProps {
  open: boolean;
  onClose: () => void;
  groupId: string;
  groupName: string;
  isAdmin: boolean;
  onlineUsers: OnlineUser[];
}

export function GroupInfoDialog({
  open,
  onClose,
  groupId,
  groupName,
  isAdmin,
  onlineUsers,
}: GroupInfoDialogProps) {
  const [members, setMembers] = useState<MemberInfo[]>([]);
  const [loading, setLoading] = useState(false);
  const [copied, setCopied] = useState(false);

  // 加载群成员
  useEffect(() => {
    if (!open || !groupId) return;
    setLoading(true);
    fetch(`/api/groups/${groupId}`)
      .then((r) => r.json())
      .then((data) => {
        if (data.group?.members) {
          setMembers(data.group.members);
        }
      })
      .catch(() => toast.error("加载成员失败"))
      .finally(() => setLoading(false));
  }, [open, groupId]);

  // 复制邀请链接（HTTP 环境下 navigator.clipboard 不可用，需 fallback）
  const copyInviteLink = async () => {
    const link = `${window.location.origin}/join/${groupId}`;
    try {
      if (navigator.clipboard && window.isSecureContext) {
        await navigator.clipboard.writeText(link);
      } else {
        const textarea = document.createElement("textarea");
        textarea.value = link;
        textarea.style.position = "fixed";
        textarea.style.opacity = "0";
        textarea.style.left = "-9999px";
        document.body.appendChild(textarea);
        textarea.focus();
        textarea.select();
        const ok = document.execCommand("copy");
        document.body.removeChild(textarea);
        if (!ok) throw new Error("execCommand failed");
      }
      setCopied(true);
      toast.success("邀请链接已复制");
      setTimeout(() => setCopied(false), 2000);
    } catch {
      toast.error("复制失败，请手动复制");
    }
  };

  // 判断用户是否在线
  const isUserOnline = (userId: string) => {
    return onlineUsers.some((u) => u.userId === userId);
  };

  // 在线用户 ID 集合
  const onlineUserIds = new Set(onlineUsers.map((u) => u.userId));

  return (
    <Dialog open={open} onClose={onClose}>
      <div className="p-5">
        {/* 头部 */}
        <div className="flex items-center gap-3 mb-5 pr-8">
          <div className="w-10 h-10 rounded-xl bg-primary/10 border border-primary/20 flex items-center justify-center flex-shrink-0">
            <Hash className="w-5 h-5 text-primary" />
          </div>
          <div className="min-w-0">
            <h2 className="font-semibold text-base truncate">{groupName}</h2>
            <p className="text-xs text-muted-foreground">
              {members.length} 位成员
              {isAdmin && onlineUsers.length > 0 && (
                <span className="text-green-500 ml-2">
                  · {onlineUsers.length} 人在线
                </span>
              )}
            </p>
          </div>
        </div>

        {/* 邀请链接 */}
        <div className="mb-5 p-3 rounded-xl bg-muted/50 border border-border/50">
          <p className="text-[11px] text-muted-foreground mb-2 flex items-center gap-1">
            <Link2 className="w-3 h-3" />
            群邀请链接
          </p>
          <div className="flex items-center gap-2">
            <code className="flex-1 text-[11px] bg-muted px-3 py-2 rounded-lg truncate select-all text-foreground/70">
              {typeof window !== "undefined"
                ? `${window.location.origin}/join/${groupId}`
                : ""}
            </code>
            <button
              onClick={copyInviteLink}
              className="flex-shrink-0 px-3 py-2 rounded-lg bg-primary text-primary-foreground hover:bg-primary/90 transition-colors text-xs flex items-center gap-1"
            >
              {copied ? (
                <Check className="w-3.5 h-3.5" />
              ) : (
                <Copy className="w-3.5 h-3.5" />
              )}
              {copied ? "已复制" : "复制"}
            </button>
          </div>
          <p className="text-[10px] text-muted-foreground/60 mt-2">
            登录会员点击链接即可加入群聊
          </p>
        </div>

        {/* 成员列表标题 */}
        <div className="flex items-center gap-2 mb-3">
          <Users className="w-4 h-4 text-muted-foreground" />
          <h3 className="text-sm font-semibold">
            群成员
            {isAdmin && (
              <span className="text-[10px] font-normal text-muted-foreground ml-2">
                🟢 在线 · ⚫ 离线
              </span>
            )}
          </h3>
        </div>

        {/* 成员列表 */}
        {loading ? (
          <div className="flex items-center justify-center py-8">
            <Loader2 className="w-5 h-5 animate-spin text-muted-foreground" />
          </div>
        ) : (
          <div className="max-h-64 overflow-y-auto space-y-1 pr-1">
            {members.map((m) => {
              const online = isUserOnline(m.user.id);
              return (
                <div
                  key={m.id}
                  className="flex items-center gap-3 px-2 py-2 rounded-lg hover:bg-muted/50 transition-colors"
                >
                  {/* 头像 + 在线状态 */}
                  <div className="relative flex-shrink-0">
                    <div className="w-8 h-8 rounded-full bg-primary/10 flex items-center justify-center text-xs font-bold text-primary">
                      {m.user.name?.[0] || "?"}
                    </div>
                    {isAdmin && (
                      <div
                        className={`absolute -bottom-0.5 -right-0.5 w-3.5 h-3.5 rounded-full border-2 border-card ${
                          online ? "bg-green-500" : "bg-muted-foreground/30"
                        }`}
                      >
                        {online && (
                          <span className="absolute inset-0 rounded-full bg-green-500 animate-pulse" />
                        )}
                      </div>
                    )}
                  </div>
                  {/* 姓名 + 房号 */}
                  <div className="min-w-0 flex-1">
                    <p className="text-sm font-medium truncate flex items-center gap-1.5">
                      {m.user.name}
                      {m.role === "owner" && (
                        <Crown className="w-3 h-3 text-amber-500 flex-shrink-0" />
                      )}
                      {m.role === "admin" && (
                        <Shield className="w-3 h-3 text-blue-500 flex-shrink-0" />
                      )}
                    </p>
                  </div>
                  {/* 角色标签 */}
                  <span
                    className={`flex-shrink-0 text-[9px] px-1.5 py-0.5 rounded font-medium ${
                      m.role === "owner"
                        ? "bg-amber-500/10 text-amber-600"
                        : m.role === "admin"
                        ? "bg-blue-500/10 text-blue-600"
                        : "bg-muted text-muted-foreground"
                    }`}
                  >
                    {m.role === "owner"
                      ? "群主"
                      : m.role === "admin"
                      ? "管理"
                      : "成员"}
                  </span>
                </div>
              );
            })}
          </div>
        )}

        {/* 底部说明 */}
        {isAdmin && (
          <p className="text-[10px] text-muted-foreground/50 mt-3 pt-3 border-t border-border/50">
            管理员视图：可查看成员在线状态
          </p>
        )}
      </div>
    </Dialog>
  );
}
