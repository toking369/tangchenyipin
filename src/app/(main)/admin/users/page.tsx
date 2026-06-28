"use client";

import { useState, useEffect } from "react";
import { useSession } from "next-auth/react";
import {
  Search,
  Shield,
  User,
  Users as UsersIcon,
  Loader2,
  Circle,
  XCircle,
  Home,
  Clock,
} from "lucide-react";
import { useRouter } from "next/navigation";
import toast from "react-hot-toast";

export default function AdminUsersPage() {
  const router = useRouter();
  const { data: session, status } = useSession();
  const [users, setUsers] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [filterArea, setFilterArea] = useState("");
  const [selectedUser, setSelectedUser] = useState<any>(null);

  // 权限检查
  useEffect(() => {
    if (status === "loading") return;
    const role = (session?.user as any)?.role;
    if (role !== "admin" && role !== "committee") {
      router.push("/");
      toast.error("无权访问");
    }
  }, [session, status, router]);

  useEffect(() => {
    const params = new URLSearchParams();
    if (search) params.set("search", search);
    if (filterArea) params.set("area", filterArea);

    fetch(`/api/admin/users?${params}`)
      .then((r) => r.json())
      .then((data) => {
        setUsers(data.users || []);
        setLoading(false);
      })
      .catch(() => setLoading(false));
  }, [search, filterArea]);

  async function toggleUserStatus(userId: string, currentStatus: string) {
    const newStatus = currentStatus === "active" ? "disabled" : "active";
    const res = await fetch("/api/admin/users", {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ userId, status: newStatus }),
    });
    if (res.ok) {
      setUsers((prev) =>
        prev.map((u) => (u.id === userId ? { ...u, status: newStatus } : u))
      );
      toast.success(newStatus === "active" ? "已启用" : "已禁用");
    }
  }

  const filteredUsers = users.filter((u) => {
    if (search && !u.name.includes(search) && !u.account?.includes(search) && !u.roomNumber.includes(search)) return false;
    if (filterArea && u.roomArea !== filterArea) return false;
    return true;
  });

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <Loader2 className="w-6 h-6 text-primary animate-spin" />
      </div>
    );
  }

  return (
    <div className="max-w-6xl mx-auto space-y-6">
      {/* 面包屑 */}
      <div className="flex items-center gap-2 text-sm text-muted-foreground">
        <Shield className="w-4 h-4 text-primary" />
        <span>/</span>
        <span className="text-foreground font-medium">用户管理</span>
      </div>

      <div>
        <h1 className="text-2xl font-bold gold-text">用户管理</h1>
        <p className="text-sm text-muted-foreground mt-1">管理社区用户及邀请关系链</p>
      </div>

      {/* 统计卡片 */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
        <div className="bg-card border border-border rounded-xl p-4">
          <p className="text-2xl font-bold text-primary">{users.length}</p>
          <p className="text-[10px] text-muted-foreground mt-1">总用户数</p>
        </div>
        <div className="bg-card border border-border rounded-xl p-4">
          <p className="text-2xl font-bold text-emerald-500">{users.filter(u => u.status === "active").length}</p>
          <p className="text-[10px] text-muted-foreground mt-1">活跃用户</p>
        </div>
        <div className="bg-card border border-border rounded-xl p-4">
          <p className="text-2xl font-bold text-destructive">{users.filter(u => u.status === "disabled").length}</p>
          <p className="text-[10px] text-muted-foreground mt-1">已禁用</p>
        </div>
        <div className="bg-card border border-border rounded-xl p-4">
          <p className="text-2xl font-bold text-amber-500">{users.filter(u => u.invitedBy).length}</p>
          <p className="text-[10px] text-muted-foreground mt-1">受邀注册</p>
        </div>
      </div>

      {/* 搜索和筛选 */}
      <div className="flex flex-wrap gap-3">
        <div className="relative flex-1 min-w-[200px]">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
          <input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="搜索房号、昵称、账号..."
            className="w-full pl-10 pr-4 py-2.5 bg-card border border-border rounded-lg text-sm text-foreground placeholder:text-muted-foreground/50 focus:outline-none focus:border-primary"
          />
        </div>
        <select
          value={filterArea}
          onChange={(e) => setFilterArea(e.target.value)}
          className="px-3 py-2.5 bg-card border border-border rounded-lg text-sm"
        >
          <option value="">全部区域</option>
          <option value="B">B区</option>
          <option value="C">C区</option>
        </select>
      </div>

      {/* 用户表格 */}
      <div className="bg-card border border-border rounded-2xl overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead>
              <tr className="border-b border-border">
                <th className="text-left px-4 py-3 text-xs text-muted-foreground font-medium">房号</th>
                <th className="text-left px-4 py-3 text-xs text-muted-foreground font-medium">昵称</th>
                <th className="text-left px-4 py-3 text-xs text-muted-foreground font-medium">账号</th>
                <th className="text-left px-4 py-3 text-xs text-muted-foreground font-medium">角色</th>
                <th className="text-left px-4 py-3 text-xs text-muted-foreground font-medium">状态</th>
                <th className="text-left px-4 py-3 text-xs text-muted-foreground font-medium">邀请人</th>
                <th className="text-left px-4 py-3 text-xs text-muted-foreground font-medium">注册时间</th>
                <th className="text-left px-4 py-3 text-xs text-muted-foreground font-medium">操作</th>
              </tr>
            </thead>
            <tbody>
              {filteredUsers.map((u) => {
                const inviter = u.invitedBy ? users.find(x => x.id === u.invitedBy) : null;
                return (
                  <tr key={u.id} className="border-b border-border/50 hover:bg-muted/30 transition-colors">
                    <td className="px-4 py-3">
                      <span className="font-mono text-sm font-medium text-primary">{u.roomNumber}</span>
                    </td>
                    <td className="px-4 py-3 text-sm">{u.name}</td>
                    <td className="px-4 py-3 text-xs text-muted-foreground font-mono">{u.account}</td>
                    <td className="px-4 py-3">
                      <span className={`px-2 py-0.5 rounded text-[10px] font-medium ${
                        u.role === "admin" ? "bg-destructive/10 text-destructive" :
                        u.role === "committee" ? "bg-primary/10 text-primary" :
                        "bg-muted text-muted-foreground"
                      }`}>
                        {u.role === "admin" ? "管理员" : u.role === "committee" ? "业委会" : u.role === "property" ? "物业" : "居民"}
                      </span>
                    </td>
                    <td className="px-4 py-3">
                      <span className={`flex items-center gap-1 text-xs ${
                        u.status === "active" ? "text-emerald-500" : "text-destructive"
                      }`}>
                        {u.status === "active" ? <Circle className="w-2 h-2 fill-current" /> : <XCircle className="w-3 h-3" />}
                        {u.status === "active" ? "正常" : "已禁用"}
                      </span>
                    </td>
                    <td className="px-4 py-3 text-xs text-muted-foreground">
                      {inviter ? `${inviter.name} (${inviter.roomNumber})` : "管理员"}
                    </td>
                    <td className="px-4 py-3 text-xs text-muted-foreground">
                      {new Date(u.createdAt).toLocaleDateString("zh-CN")}
                    </td>
                    <td className="px-4 py-3">
                      <button
                        onClick={() => toggleUserStatus(u.id, u.status)}
                        className={`px-2.5 py-1 rounded text-[10px] font-medium ${
                          u.status === "active"
                            ? "text-destructive hover:bg-destructive/10"
                            : "text-emerald-500 hover:bg-emerald-500/10"
                        }`}
                      >
                        {u.status === "active" ? "禁用" : "启用"}
                      </button>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
        {filteredUsers.length === 0 && (
          <div className="text-center py-12 text-muted-foreground text-sm">暂无用户</div>
        )}
      </div>
    </div>
  );
}
