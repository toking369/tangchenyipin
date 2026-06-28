"use client";

import { useState, useEffect } from "react";
import { useSession } from "next-auth/react";
import {
  Hash,
  Users as UsersIcon,
  Plus,
  Lock,
  Globe,
  Building2,
  Search,
  Loader2,
} from "lucide-react";
import Link from "next/link";
import toast from "react-hot-toast";

export default function GroupsPage() {
  const { data: session } = useSession();
  const [groups, setGroups] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [showCreate, setShowCreate] = useState(false);
  const [newGroup, setNewGroup] = useState({ name: "", description: "", isPublic: true });

  useEffect(() => {
    fetch("/api/groups")
      .then((r) => r.json())
      .then((data) => {
        setGroups(data.groups || []);
        setLoading(false);
      })
      .catch(() => setLoading(false));
  }, []);

  async function handleCreate() {
    if (!newGroup.name.trim()) return toast.error("请输入群组名称");
    const res = await fetch("/api/groups", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(newGroup),
    });
    const data = await res.json();
    if (data.group) {
      setGroups((prev) => [data.group, ...prev]);
      setShowCreate(false);
      setNewGroup({ name: "", description: "", isPublic: true });
      toast.success("群组创建成功");
    }
  }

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
          <h1 className="text-2xl font-bold gold-text">群组广场</h1>
          <p className="text-sm text-muted-foreground mt-1">发现和加入感兴趣的群组</p>
        </div>
        <button
          onClick={() => setShowCreate(!showCreate)}
          className="flex items-center gap-2 px-4 py-2.5 bg-primary text-primary-foreground rounded-xl text-sm font-medium hover:bg-primary/90 transition-all"
        >
          <Plus className="w-4 h-4" /> 创建群组
        </button>
      </div>

      {/* 创建群组表单 */}
      {showCreate && (
        <div className="bg-card border border-border rounded-2xl p-6 animate-in slide-in-from-top-4">
          <h3 className="font-semibold mb-4">创建新群组</h3>
          <div className="space-y-3">
            <input
              value={newGroup.name}
              onChange={(e) => setNewGroup({ ...newGroup, name: e.target.value })}
              placeholder="群组名称"
              className="w-full px-4 py-3 bg-muted/50 border border-border rounded-lg text-sm text-foreground placeholder:text-muted-foreground/50 focus:outline-none focus:border-primary"
            />
            <textarea
              value={newGroup.description}
              onChange={(e) => setNewGroup({ ...newGroup, description: e.target.value })}
              placeholder="群组描述（可选）"
              rows={2}
              className="w-full px-4 py-3 bg-muted/50 border border-border rounded-lg text-sm text-foreground placeholder:text-muted-foreground/50 focus:outline-none focus:border-primary resize-none"
            />
            <div className="flex items-center gap-4">
              <button
                onClick={() => setNewGroup({ ...newGroup, isPublic: true })}
                className={`flex items-center gap-2 px-3 py-2 rounded-lg text-xs ${
                  newGroup.isPublic ? "bg-primary/10 text-primary border border-primary/20" : "text-muted-foreground"
                }`}
              >
                <Globe className="w-3.5 h-3.5" /> 公开
              </button>
              <button
                onClick={() => setNewGroup({ ...newGroup, isPublic: false })}
                className={`flex items-center gap-2 px-3 py-2 rounded-lg text-xs ${
                  !newGroup.isPublic ? "bg-primary/10 text-primary border border-primary/20" : "text-muted-foreground"
                }`}
              >
                <Lock className="w-3.5 h-3.5" /> 邀请制
              </button>
            </div>
            <div className="flex gap-2 pt-2">
              <button onClick={handleCreate} className="px-4 py-2 bg-primary text-primary-foreground rounded-lg text-sm font-medium">
                创建
              </button>
              <button onClick={() => setShowCreate(false)} className="px-4 py-2 bg-muted rounded-lg text-sm">
                取消
              </button>
            </div>
          </div>
        </div>
      )}

      {/* 群组列表 */}
      {groups.length === 0 ? (
        <div className="text-center py-16 text-muted-foreground">
          <UsersIcon className="w-12 h-12 mx-auto opacity-20 mb-3" />
          <p className="text-sm">暂无群组，创建第一个吧</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {groups.map((g) => (
            <Link
              key={g.id}
              href={`/groups/${g.id}`}
              className="bg-card border border-border rounded-xl p-5 card-hover"
            >
              <div className="flex items-start gap-3">
                <div className="w-12 h-12 rounded-xl bg-primary/10 border border-primary/20 flex items-center justify-center flex-shrink-0">
                  {g.type === "official" ? (
                    <Building2 className="w-6 h-6 text-primary" />
                  ) : (
                    <Hash className="w-6 h-6 text-primary" />
                  )}
                </div>
                <div className="flex-1 min-w-0">
                  <h3 className="font-semibold text-sm truncate">{g.name}</h3>
                  {g.description && (
                    <p className="text-xs text-muted-foreground mt-1 line-clamp-2">
                      {g.description}
                    </p>
                  )}
                  <div className="flex items-center gap-3 mt-3 text-[10px] text-muted-foreground">
                    <span className="flex items-center gap-1">
                      <UsersIcon className="w-3 h-3" />
                      {g._count?.members || 0}人
                    </span>
                    <span>{g.isPublic ? "公开" : "邀请制"}</span>
                  </div>
                </div>
              </div>
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}
