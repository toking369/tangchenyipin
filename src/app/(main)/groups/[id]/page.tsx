"use client";

import { useState, useEffect } from "react";
import { useParams, useRouter } from "next/navigation";
import { useSession } from "next-auth/react";
import {
  ArrowLeft,
  Hash,
  Users as UsersIcon,
  Lock,
  Globe,
  Building2,
  Loader2,
  UserPlus,
  LogOut,
  User,
  Crown,
  Shield,
  Trash2,
  MessageSquare,
} from "lucide-react";
import toast from "react-hot-toast";
import Link from "next/link";

export default function GroupDetailPage() {
  const { id } = useParams();
  const router = useRouter();
  const { data: session } = useSession();
  const [group, setGroup] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  const userId = (session?.user as any)?.id;

  useEffect(() => {
    fetchGroup();
  }, [id]);

  async function fetchGroup() {
    const res = await fetch(`/api/groups/${id}`);
    const data = await res.json();
    setGroup(data.group || null);
    setLoading(false);
  }

  async function handleJoin() {
    const res = await fetch(`/api/groups/${id}/join`, { method: "POST" });
    const data = await res.json();
    if (res.ok) {
      toast.success("加入成功");
      fetchGroup();
    } else {
      toast.error(data.message || "操作失败");
    }
  }

  async function handleLeave() {
    if (!confirm("确定要退出群组？")) return;
    const res = await fetch(`/api/groups/${id}/leave`, { method: "POST" });
    const data = await res.json();
    if (res.ok) {
      toast.success("已退出");
      fetchGroup();
    } else {
      toast.error(data.message || "操作失败");
    }
  }

  async function handleDelete() {
    if (!confirm("确定删除此群组？此操作不可恢复！")) return;
    const res = await fetch(`/api/groups/${id}`, { method: "DELETE" });
    if (res.ok) {
      toast.success("群组已删除");
      router.push("/groups");
    }
  }

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <Loader2 className="w-6 h-6 text-primary animate-spin" />
      </div>
    );
  }

  if (!group) {
    return (
      <div className="max-w-3xl mx-auto text-center py-16">
        <Hash className="w-16 h-16 mx-auto text-muted-foreground/20 mb-4" />
        <p className="text-muted-foreground">群组不存在</p>
        <Link href="/groups" className="inline-block mt-4 px-4 py-2 bg-muted rounded-lg text-sm">
          返回群组列表
        </Link>
      </div>
    );
  }

  const memberCount = group.memberCount || 0;

  return (
    <div className="max-w-3xl mx-auto space-y-6">
      <Link href="/groups" className="flex items-center gap-2 text-sm text-muted-foreground hover:text-foreground transition-colors">
        <ArrowLeft className="w-4 h-4" />
        返回群组列表
      </Link>

      {/* 群组信息 */}
      <div className="bg-card border border-border rounded-2xl overflow-hidden">
        <div className="h-24 bg-gradient-to-r from-primary/10 via-primary/5 to-transparent" />
        <div className="px-6 pb-6 -mt-12">
          <div className="w-16 h-16 rounded-2xl bg-card border-4 border-card flex items-center justify-center">
            {group.type === "official" ? (
              <Building2 className="w-8 h-8 text-primary" />
            ) : (
              <Hash className="w-8 h-8 text-primary" />
            )}
          </div>
          <div className="flex items-start justify-between mt-3">
            <div>
              <h1 className="text-xl font-bold">{group.name}</h1>
              <div className="flex items-center gap-3 mt-2 text-sm text-muted-foreground">
                <span className="flex items-center gap-1">
                  <UsersIcon className="w-4 h-4" />
                  {memberCount}位成员
                </span>
                <span className="flex items-center gap-1">
                  {group.isPublic ? <Globe className="w-3.5 h-3.5" /> : <Lock className="w-3.5 h-3.5" />}
                  {group.isPublic ? "公开群组" : "邀请制"}
                </span>
              </div>
              {group.description && (
                <p className="text-sm text-muted-foreground mt-3">{group.description}</p>
              )}
            </div>
            <div className="flex gap-2">
              {group.isMember ? (
                <>
                  <Link
                    href={`/chat?group=${group.id}`}
                    className="flex items-center gap-1.5 px-4 py-2.5 bg-primary text-primary-foreground rounded-xl text-sm font-medium hover:bg-primary/90 transition-all"
                  >
                    <MessageSquare className="w-4 h-4" /> 进入群聊
                  </Link>
                  {group.userRole !== "owner" && (
                    <button onClick={handleLeave} className="flex items-center gap-1.5 px-4 py-2.5 bg-muted rounded-xl text-sm hover:bg-destructive/10 hover:text-destructive transition-all">
                      <LogOut className="w-4 h-4" />
                    </button>
                  )}
                </>
              ) : (
                <button onClick={handleJoin} className="flex items-center gap-2 px-5 py-2.5 bg-primary text-primary-foreground rounded-xl text-sm font-medium hover:bg-primary/90 transition-all">
                  <UserPlus className="w-4 h-4" /> 加入群组
                </button>
              )}
              {(group.userRole === "owner" || group.userRole === "admin") && (
                <button onClick={handleDelete} className="flex items-center gap-1.5 px-3 py-2.5 bg-muted rounded-xl text-sm text-muted-foreground hover:bg-destructive/10 hover:text-destructive transition-all">
                  <Trash2 className="w-4 h-4" />
                </button>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* 成员列表 */}
      <div className="bg-card border border-border rounded-2xl p-6">
        <h3 className="font-semibold text-sm mb-4 flex items-center gap-2">
          <UsersIcon className="w-4 h-4 text-primary" />
          成员列表 ({memberCount})
        </h3>
        <div className="space-y-2">
          {group.members?.map((m: any) => (
            <div key={m.id} className="flex items-center justify-between p-3 rounded-xl bg-muted/30 hover:bg-muted/50 transition-colors">
              <div className="flex items-center gap-3">
                <div className="w-9 h-9 rounded-xl bg-primary/10 border border-primary/20 flex items-center justify-center">
                  <User className="w-4 h-4 text-primary" />
                </div>
                <div>
                  <p className="text-sm font-medium flex items-center gap-1.5">
                    {m.user.name}
                    {m.role === "owner" && <Crown className="w-3 h-3 text-amber-400" />}
                    {m.role === "admin" && <Shield className="w-3 h-3 text-primary" />}
                  </p>
                </div>
              </div>
              <span className="text-[10px] text-muted-foreground">
                {m.role === "owner" ? "群主" : m.role === "admin" ? "管理员" : "成员"}
              </span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
