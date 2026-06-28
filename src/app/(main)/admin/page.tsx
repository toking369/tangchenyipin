"use client";

import { useState, useEffect } from "react";
import { useSession } from "next-auth/react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import {
  Search,
  Shield,
  Users,
  Loader2,
  Circle,
  XCircle,
  Hash,
  Plus,
  Lock,
  Globe,
  Building2,
  Trash2,
  ChevronRight,
  UserCog,
  Users2,
  StickyNote,
  ShoppingBag,
  MessageSquareText,
  Tag,
  Eye,
  Edit3,
  Check,
  X,
  GripVertical,
} from "lucide-react";
import toast from "react-hot-toast";

type TabKey = "users" | "groups" | "forum" | "market" | "categories";

export default function AdminPage() {
  const router = useRouter();
  const { data: session, status } = useSession();
  const [activeTab, setActiveTab] = useState<TabKey>("users");

  // 权限检查
  useEffect(() => {
    if (status === "loading") return;
    const role = (session?.user as any)?.role;
    if (role !== "admin" && role !== "committee") {
      router.push("/");
      toast.error("无权访问");
    }
  }, [session, status, router]);

  if (status === "loading") {
    return (
      <div className="flex items-center justify-center h-64">
        <Loader2 className="w-6 h-6 text-primary animate-spin" />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* 顶部标题 */}
      <div className="flex items-center gap-3">
        <div className="w-10 h-10 rounded-xl bg-primary/10 border border-primary/20 flex items-center justify-center">
          <Shield className="w-5 h-5 text-primary" />
        </div>
        <div>
          <h1 className="text-2xl font-bold gold-text">管理后台</h1>
          <p className="text-sm text-muted-foreground">社区用户与群组管理</p>
        </div>
      </div>

      {/* Tab 切换 */}
      <div className="flex gap-1 p-1 bg-muted/50 rounded-2xl w-fit flex-wrap">
        <button
          onClick={() => setActiveTab("users")}
          className={`flex items-center gap-2 px-5 py-2.5 rounded-xl text-sm font-medium transition-all ${
            activeTab === "users"
              ? "bg-card text-foreground shadow-sm ring-1 ring-border/50"
              : "text-muted-foreground hover:text-foreground"
          }`}
        >
          <UserCog className="w-4 h-4" />
          用户管理
        </button>
        <button
          onClick={() => setActiveTab("groups")}
          className={`flex items-center gap-2 px-5 py-2.5 rounded-xl text-sm font-medium transition-all ${
            activeTab === "groups"
              ? "bg-card text-foreground shadow-sm ring-1 ring-border/50"
              : "text-muted-foreground hover:text-foreground"
          }`}
        >
          <Users2 className="w-4 h-4" />
          群组管理
        </button>
        <button
          onClick={() => setActiveTab("forum")}
          className={`flex items-center gap-2 px-5 py-2.5 rounded-xl text-sm font-medium transition-all ${
            activeTab === "forum"
              ? "bg-card text-foreground shadow-sm ring-1 ring-border/50"
              : "text-muted-foreground hover:text-foreground"
          }`}
        >
          <StickyNote className="w-4 h-4" />
          贴吧管理
        </button>
        <button
          onClick={() => setActiveTab("market")}
          className={`flex items-center gap-2 px-5 py-2.5 rounded-xl text-sm font-medium transition-all ${
            activeTab === "market"
              ? "bg-card text-foreground shadow-sm ring-1 ring-border/50"
              : "text-muted-foreground hover:text-foreground"
          }`}
        >
          <ShoppingBag className="w-4 h-4" />
          二手管理
        </button>
        <button
          onClick={() => setActiveTab("categories")}
          className={`flex items-center gap-2 px-5 py-2.5 rounded-xl text-sm font-medium transition-all ${
            activeTab === "categories"
              ? "bg-card text-foreground shadow-sm ring-1 ring-border/50"
              : "text-muted-foreground hover:text-foreground"
          }`}
        >
          <Tag className="w-4 h-4" />
          分类管理
        </button>
      </div>

      {/* Tab 内容 */}
      {activeTab === "users" && <UsersPanel />}
      {activeTab === "groups" && <GroupsPanel />}
      {activeTab === "forum" && <ForumPanel />}
      {activeTab === "market" && <MarketPanel />}
      {activeTab === "categories" && <CategoriesPanel />}
    </div>
  );
}

/* ==================== 用户管理面板 ==================== */

function UsersPanel() {
  const { data: session } = useSession();
  const [users, setUsers] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [filterArea, setFilterArea] = useState("");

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

  async function changeUserRole(userId: string, newRole: string) {
    const res = await fetch("/api/admin/users", {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ userId, role: newRole }),
    });
    if (res.ok) {
      setUsers((prev) =>
        prev.map((u) => (u.id === userId ? { ...u, role: newRole } : u))
      );
      toast.success("角色已更新");
    } else {
      const data = await res.json().catch(() => ({}));
      toast.error(data.message || "更新失败");
    }
  }

  const filteredUsers = users.filter((u) => {
    if (search && !u.name.includes(search) && !u.account?.includes(search) && !u.roomNumber.includes(search)) return false;
    if (filterArea && u.roomArea !== filterArea) return false;
    return true;
  });

  if (loading) {
    return (
      <div className="flex items-center justify-center h-48">
        <Loader2 className="w-5 h-5 text-primary animate-spin" />
      </div>
    );
  }

  return (
    <div className="space-y-4">
      {/* 统计卡片 */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
        <StatCard value={users.length} label="总用户数" color="primary" />
        <StatCard value={users.filter((u) => u.status === "active").length} label="活跃用户" color="emerald" />
        <StatCard value={users.filter((u) => u.status === "disabled").length} label="已禁用" color="destructive" />
        <StatCard value={users.filter((u) => u.invitedBy).length} label="受邀注册" color="amber" />
      </div>

      {/* 搜索和筛选 */}
      <div className="flex flex-wrap gap-3">
        <div className="relative flex-1 min-w-[200px]">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
          <input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="搜索房号、昵称、账号..."
            className="w-full pl-10 pr-4 py-2.5 bg-card border border-border rounded-xl text-sm text-foreground placeholder:text-muted-foreground/50 focus:outline-none focus:border-primary transition-colors"
          />
        </div>
        <select
          value={filterArea}
          onChange={(e) => setFilterArea(e.target.value)}
          className="px-3 py-2.5 bg-card border border-border rounded-xl text-sm text-foreground focus:outline-none focus:border-primary transition-colors"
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
              <tr className="border-b border-border bg-muted/30">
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
                const inviter = u.invitedBy ? users.find((x) => x.id === u.invitedBy) : null;
                return (
                  <tr key={u.id} className="border-b border-border/50 hover:bg-muted/30 transition-colors">
                    <td className="px-4 py-3">
                      <span className="font-mono text-sm font-medium text-primary">{u.roomNumber}</span>
                    </td>
                    <td className="px-4 py-3 text-sm">{u.name}</td>
                    <td className="px-4 py-3 text-xs text-muted-foreground font-mono">{u.account}</td>
                    <td className="px-4 py-3">
                      {u.role === "admin" || u.id === (session?.user as any)?.id ? (
                        <span
                          className={`px-2 py-0.5 rounded text-[10px] font-medium ${
                            u.role === "admin"
                              ? "bg-destructive/10 text-destructive"
                              : u.role === "committee"
                              ? "bg-primary/10 text-primary"
                              : u.role === "property"
                              ? "bg-violet-100 dark:bg-violet-500/10 text-violet-600 dark:text-violet-400"
                              : "bg-muted text-muted-foreground"
                          }`}
                        >
                          {u.role === "admin"
                            ? "管理员"
                            : u.role === "committee"
                            ? "业委会"
                            : u.role === "property"
                            ? "物业"
                            : "居民"}
                        </span>
                      ) : (
                        <select
                          value={u.role}
                          onChange={(e) => changeUserRole(u.id, e.target.value)}
                          className={`px-2 py-1 rounded text-[10px] font-medium border-0 cursor-pointer ${
                            u.role === "committee"
                              ? "bg-primary/10 text-primary"
                              : u.role === "property"
                              ? "bg-violet-100 dark:bg-violet-500/10 text-violet-600 dark:text-violet-400"
                              : "bg-muted text-muted-foreground"
                          }`}
                          title="修改角色"
                        >
                          <option value="resident">居民</option>
                          <option value="property">物业</option>
                          <option value="committee">业委会</option>
                        </select>
                      )}
                    </td>
                    <td className="px-4 py-3">
                      <span
                        className={`flex items-center gap-1 text-xs ${
                          u.status === "active" ? "text-emerald-500" : "text-destructive"
                        }`}
                      >
                        {u.status === "active" ? (
                          <Circle className="w-2 h-2 fill-current" />
                        ) : (
                          <XCircle className="w-3 h-3" />
                        )}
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
                        className={`px-2.5 py-1 rounded-lg text-[10px] font-medium transition-colors ${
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
          <div className="text-center py-12 text-muted-foreground text-sm">暂无匹配用户</div>
        )}
      </div>
    </div>
  );
}

/* ==================== 群组管理面板 ==================== */

function GroupsPanel() {
  const [groups, setGroups] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [showCreate, setShowCreate] = useState(false);
  const [newGroup, setNewGroup] = useState({ name: "", description: "", isPublic: true });
  const [creating, setCreating] = useState(false);

  useEffect(() => {
    fetchGroups();
  }, []);

  function fetchGroups() {
    setLoading(true);
    fetch("/api/groups")
      .then((r) => r.json())
      .then((data) => {
        setGroups(data.groups || []);
        setLoading(false);
      })
      .catch(() => setLoading(false));
  }

  async function handleCreate() {
    if (!newGroup.name.trim()) return toast.error("请输入群组名称");
    setCreating(true);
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
    } else {
      toast.error(data.error || "创建失败");
    }
    setCreating(false);
  }

  async function handleDelete(groupId: string, groupName: string) {
    if (!confirm(`确定要删除群组「${groupName}」吗？此操作不可撤销。`)) return;
    const res = await fetch(`/api/groups/${groupId}`, { method: "DELETE" });
    if (res.ok) {
      setGroups((prev) => prev.filter((g) => g.id !== groupId));
      toast.success("群组已删除");
    } else {
      toast.error("删除失败");
    }
  }

  if (loading) {
    return (
      <div className="flex items-center justify-center h-48">
        <Loader2 className="w-5 h-5 text-primary animate-spin" />
      </div>
    );
  }

  return (
    <div className="space-y-4">
      {/* 统计与操作 */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex gap-3">
          <StatCard value={groups.length} label="群组总数" color="primary" compact />
          <StatCard value={groups.reduce((s, g) => s + (g._count?.members || 0), 0)} label="群组成员" color="emerald" compact />
        </div>
        <button
          onClick={() => setShowCreate(!showCreate)}
          className="flex items-center gap-2 px-4 py-2.5 bg-primary text-primary-foreground rounded-xl text-sm font-medium hover:bg-primary/90 transition-all"
        >
          <Plus className="w-4 h-4" /> 创建群组
        </button>
      </div>

      {/* 创建表单 */}
      {showCreate && (
        <div className="bg-card border border-border rounded-2xl p-5 animate-in slide-in-from-top-4">
          <h3 className="font-semibold text-sm mb-4">创建新群组</h3>
          <div className="space-y-3">
            <input
              value={newGroup.name}
              onChange={(e) => setNewGroup({ ...newGroup, name: e.target.value })}
              placeholder="群组名称"
              className="w-full px-4 py-2.5 bg-muted/50 border border-border rounded-xl text-sm text-foreground placeholder:text-muted-foreground/50 focus:outline-none focus:border-primary transition-colors"
            />
            <textarea
              value={newGroup.description}
              onChange={(e) => setNewGroup({ ...newGroup, description: e.target.value })}
              placeholder="群组描述（可选）"
              rows={2}
              className="w-full px-4 py-2.5 bg-muted/50 border border-border rounded-xl text-sm text-foreground placeholder:text-muted-foreground/50 focus:outline-none focus:border-primary resize-none transition-colors"
            />
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => setNewGroup({ ...newGroup, isPublic: true })}
                className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium transition-all ${
                  newGroup.isPublic
                    ? "bg-primary/10 text-primary ring-1 ring-primary/20"
                    : "text-muted-foreground hover:bg-muted"
                }`}
              >
                <Globe className="w-3.5 h-3.5" /> 公开
              </button>
              <button
                type="button"
                onClick={() => setNewGroup({ ...newGroup, isPublic: false })}
                className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium transition-all ${
                  !newGroup.isPublic
                    ? "bg-primary/10 text-primary ring-1 ring-primary/20"
                    : "text-muted-foreground hover:bg-muted"
                }`}
              >
                <Lock className="w-3.5 h-3.5" /> 邀请制
              </button>
            </div>
            <div className="flex gap-2 pt-1">
              <button
                onClick={handleCreate}
                disabled={creating}
                className="px-4 py-2 bg-primary text-primary-foreground rounded-xl text-sm font-medium hover:bg-primary/90 disabled:opacity-50 transition-all flex items-center gap-1.5"
              >
                {creating && <Loader2 className="w-3.5 h-3.5 animate-spin" />}
                创建
              </button>
              <button
                onClick={() => setShowCreate(false)}
                className="px-4 py-2 bg-muted text-foreground rounded-xl text-sm hover:bg-muted/80 transition-all"
              >
                取消
              </button>
            </div>
          </div>
        </div>
      )}

      {/* 群组列表 */}
      <div className="bg-card border border-border rounded-2xl overflow-hidden">
        {groups.length === 0 ? (
          <div className="text-center py-16 text-muted-foreground">
            <Users className="w-12 h-12 mx-auto opacity-20 mb-3" />
            <p className="text-sm">暂无群组，点击上方按钮创建</p>
          </div>
        ) : (
          <div className="divide-y divide-border">
            {groups.map((g) => (
              <div
                key={g.id}
                className="flex items-center gap-4 px-5 py-4 hover:bg-muted/30 transition-colors"
              >
                {/* 图标 */}
                <div className="w-11 h-11 rounded-xl bg-primary/10 border border-primary/20 flex items-center justify-center flex-shrink-0">
                  {g.type === "official" ? (
                    <Building2 className="w-5 h-5 text-primary" />
                  ) : (
                    <Hash className="w-5 h-5 text-primary" />
                  )}
                </div>

                {/* 信息 */}
                <div className="flex-1 min-w-0">
                  <h4 className="font-semibold text-sm truncate">{g.name}</h4>
                  {g.description && (
                    <p className="text-xs text-muted-foreground mt-0.5 line-clamp-1">{g.description}</p>
                  )}
                  <div className="flex items-center gap-3 mt-1.5">
                    <span className="flex items-center gap-1 text-[10px] text-muted-foreground">
                      <Users className="w-3 h-3" />
                      {g._count?.members || 0} 人
                    </span>
                    <span className="text-[10px] px-1.5 py-0.5 rounded bg-muted text-muted-foreground">
                      {g.isPublic ? "公开" : "邀请制"}
                    </span>
                  </div>
                </div>

                {/* 操作按钮 */}
                <div className="flex items-center gap-1.5 flex-shrink-0">
                  <Link
                    href={`/groups/${g.id}`}
                    className="p-2 rounded-lg text-muted-foreground hover:text-foreground hover:bg-muted transition-all"
                    title="查看详情"
                  >
                    <ChevronRight className="w-4 h-4" />
                  </Link>
                  <button
                    onClick={() => handleDelete(g.id, g.name)}
                    className="p-2 rounded-lg text-muted-foreground hover:text-destructive hover:bg-destructive/10 transition-all"
                    title="删除群组"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

/* ==================== 贴吧管理面板 ==================== */

function ForumPanel() {
  const [posts, setPosts] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [filterType, setFilterType] = useState("");
  const [filterCategory, setFilterCategory] = useState("");
  const [forumTypes, setForumTypes] = useState<any[]>([]);
  const [forumCategories, setForumCategories] = useState<any[]>([]);

  // 加载分类选项
  useEffect(() => {
    fetch("/api/categories")
      .then((r) => r.json())
      .then((data) => {
        const cats = data.categories || [];
        setForumTypes(cats.filter((c: any) => c.scope === "forum_type"));
        setForumCategories(cats.filter((c: any) => c.scope === "forum_category"));
      })
      .catch(() => {});
  }, []);

  // 加载帖子（带筛选参数）
  useEffect(() => {
    setLoading(true);
    const params = new URLSearchParams();
    if (search) params.set("search", search);
    if (filterType) params.set("type", filterType);
    if (filterCategory) params.set("category", filterCategory);

    fetch(`/api/admin/forum?${params}`)
      .then((r) => r.json())
      .then((data) => {
        setPosts(data.posts || []);
        setLoading(false);
      })
      .catch(() => setLoading(false));
  }, [search, filterType, filterCategory]);

  async function handleDelete(postId: string, title: string) {
    if (!confirm(`确定要删除帖子「${title}」吗？此操作不可撤销。`)) return;
    const res = await fetch(`/api/admin/forum/${postId}`, { method: "DELETE" });
    if (res.ok) {
      setPosts((prev) => prev.filter((p) => p.id !== postId));
      toast.success("帖子已删除");
    } else {
      toast.error("删除失败");
    }
  }

  const typeLabel: Record<string, string> = {
    discussion: "讨论", help: "求助", share: "分享",
    activity: "活动", suggestion: "建议",
  };

  const typeColor: Record<string, string> = {
    discussion: "bg-blue-500/10 text-blue-500",
    help: "bg-amber-500/10 text-amber-500",
    share: "bg-emerald-500/10 text-emerald-500",
    activity: "bg-violet-500/10 text-violet-500",
    suggestion: "bg-rose-500/10 text-rose-500",
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-48">
        <Loader2 className="w-5 h-5 text-primary animate-spin" />
      </div>
    );
  }

  return (
    <div className="space-y-4">
      {/* 统计卡片 */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
        <StatCard value={posts.length} label="当前筛选结果" color="primary" compact />
        <StatCard value={posts.filter((p) => p._count?.comments > 0).length} label="有回复" color="emerald" compact />
        <StatCard value={posts.filter((p) => p.type === "discussion").length} label="讨论" color="primary" compact />
        <StatCard value={posts.filter((p) => p.type === "help").length} label="求助" color="amber" compact />
      </div>

      {/* 搜索与筛选工具栏 */}
      <div className="bg-card border border-border rounded-2xl p-4">
        <div className="flex flex-wrap gap-2.5 items-center">
          {/* 搜索框 */}
          <div className="relative flex-1 min-w-[200px]">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
            <input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="搜索标题、作者、房号..."
              className="w-full pl-10 pr-10 py-2.5 bg-muted/50 border border-border rounded-xl text-sm text-foreground placeholder:text-muted-foreground/50 focus:outline-none focus:border-primary transition-colors"
            />
            {search && (
              <button
                onClick={() => setSearch("")}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground transition-colors"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            )}
          </div>

          {/* 类型筛选 */}
          <select
            value={filterType}
            onChange={(e) => setFilterType(e.target.value)}
            className="px-3 py-2.5 bg-muted/50 border border-border rounded-xl text-sm text-foreground focus:outline-none focus:border-primary transition-colors min-w-[100px] cursor-pointer"
          >
            <option value="">全部类型</option>
            {forumTypes.map((t: any) => (
              <option key={t.key} value={t.key}>{t.name}</option>
            ))}
          </select>

          {/* 分类筛选 */}
          <select
            value={filterCategory}
            onChange={(e) => setFilterCategory(e.target.value)}
            className="px-3 py-2.5 bg-muted/50 border border-border rounded-xl text-sm text-foreground focus:outline-none focus:border-primary transition-colors min-w-[100px] cursor-pointer"
          >
            <option value="">全部分类</option>
            {forumCategories.map((c: any) => (
              <option key={c.key} value={c.key}>{c.name}</option>
            ))}
          </select>

          {/* 清除所有筛选 */}
          {(search || filterType || filterCategory) && (
            <button
              onClick={() => { setSearch(""); setFilterType(""); setFilterCategory(""); }}
              className="px-3 py-2 text-xs text-muted-foreground hover:text-foreground hover:bg-muted rounded-lg transition-colors flex items-center gap-1 flex-shrink-0"
            >
              <X className="w-3 h-3" /> 清除筛选
            </button>
          )}
        </div>
      </div>

      {/* 帖子列表 */}
      <div className="bg-card border border-border rounded-2xl overflow-hidden">
        {posts.length === 0 ? (
          <div className="text-center py-16 text-muted-foreground">
            <StickyNote className="w-12 h-12 mx-auto opacity-20 mb-3" />
            <p className="text-sm">{search || filterType || filterCategory ? "无匹配帖子" : "暂无帖子"}</p>
          </div>
        ) : (
          <div className="divide-y divide-border">
            {posts.map((p) => (
              <div key={p.id} className="flex items-center gap-4 px-5 py-4 hover:bg-muted/30 transition-colors">
                <div className="w-11 h-11 rounded-xl bg-blue-500/10 border border-blue-500/20 flex items-center justify-center flex-shrink-0">
                  <StickyNote className="w-5 h-5 text-blue-500" />
                </div>
                <div className="flex-1 min-w-0">
                  <h4 className="font-semibold text-sm truncate">{p.title}</h4>
                  <div className="flex items-center gap-3 mt-1.5">
                    <span className="text-xs text-muted-foreground">
                      {p.author?.name} · {p.author?.roomNumber}
                    </span>
                    <span className={`text-[10px] px-1.5 py-0.5 rounded font-medium ${typeColor[p.type] || "bg-muted text-muted-foreground"}`}>
                      {typeLabel[p.type] || p.type}
                    </span>
                    {p.category && (
                      <span className="text-[10px] px-1.5 py-0.5 rounded bg-muted text-muted-foreground">
                        {forumCategories.find((c: any) => c.key === p.category)?.name || p.category}
                      </span>
                    )}
                    <span className="flex items-center gap-1 text-[10px] text-muted-foreground">
                      <MessageSquareText className="w-3 h-3" />
                      {p._count?.comments || 0}
                    </span>
                    <span className="text-[10px] text-muted-foreground/60">
                      {new Date(p.createdAt).toLocaleDateString("zh-CN")}
                    </span>
                  </div>
                </div>
                <div className="flex items-center gap-1.5 flex-shrink-0">
                  <Link
                    href={`/forum/${p.id}`}
                    className="p-2 rounded-lg text-muted-foreground hover:text-foreground hover:bg-muted transition-all"
                    title="查看"
                  >
                    <Eye className="w-4 h-4" />
                  </Link>
                  <button
                    onClick={() => handleDelete(p.id, p.title)}
                    className="p-2 rounded-lg text-muted-foreground hover:text-destructive hover:bg-destructive/10 transition-all"
                    title="删除"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

/* ==================== 二手管理面板 ==================== */

function MarketPanel() {
  const [items, setItems] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [filterType, setFilterType] = useState("");
  const [filterCategory, setFilterCategory] = useState("");
  const [filterStatus, setFilterStatus] = useState("");
  const [marketTypes, setMarketTypes] = useState<any[]>([]);
  const [marketCategories, setMarketCategories] = useState<any[]>([]);

  // 加载分类选项
  useEffect(() => {
    fetch("/api/categories")
      .then((r) => r.json())
      .then((data) => {
        const cats = data.categories || [];
        setMarketTypes(cats.filter((c: any) => c.scope === "market_type"));
        setMarketCategories(cats.filter((c: any) => c.scope === "market_category"));
      })
      .catch(() => {});
  }, []);

  // 加载商品（带筛选参数）
  useEffect(() => {
    setLoading(true);
    const params = new URLSearchParams();
    if (search) params.set("search", search);
    if (filterType) params.set("type", filterType);
    if (filterCategory) params.set("category", filterCategory);
    if (filterStatus) params.set("status", filterStatus);

    fetch(`/api/admin/market?${params}`)
      .then((r) => r.json())
      .then((data) => {
        setItems(data.items || []);
        setLoading(false);
      })
      .catch(() => setLoading(false));
  }, [search, filterType, filterCategory, filterStatus]);

  async function handleDelete(itemId: string, title: string) {
    if (!confirm(`确定要删除「${title}」吗？此操作不可撤销。`)) return;
    const res = await fetch(`/api/admin/market/${itemId}`, { method: "DELETE" });
    if (res.ok) {
      setItems((prev) => prev.filter((i) => i.id !== itemId));
      toast.success("已删除");
    } else {
      toast.error("删除失败");
    }
  }

  const typeLabel: Record<string, string> = { sell: "出售", buy: "求购", exchange: "交换" };
  const typeColor: Record<string, string> = {
    sell: "bg-emerald-500/10 text-emerald-500",
    buy: "bg-blue-500/10 text-blue-500",
    exchange: "bg-violet-500/10 text-violet-500",
  };
  const statusLabel: Record<string, string> = {
    active: "在售", sold: "已售", removed: "已下架",
  };
  const statusColor: Record<string, string> = {
    active: "text-emerald-500 bg-emerald-500/10",
    sold: "text-amber-500 bg-amber-500/10",
    removed: "text-muted-foreground bg-muted",
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-48">
        <Loader2 className="w-5 h-5 text-primary animate-spin" />
      </div>
    );
  }

  return (
    <div className="space-y-4">
      {/* 统计卡片 */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
        <StatCard value={items.length} label="当前筛选结果" color="primary" compact />
        <StatCard value={items.filter((i) => i.status === "active").length} label="在售" color="emerald" compact />
        <StatCard value={items.filter((i) => i.status === "sold").length} label="已售" color="amber" compact />
        <StatCard value={items.filter((i) => i.type === "sell").length} label="出售" color="primary" compact />
      </div>

      {/* 搜索与筛选工具栏 */}
      <div className="bg-card border border-border rounded-2xl p-4">
        <div className="flex flex-wrap gap-2.5 items-center">
          {/* 搜索框 */}
          <div className="relative flex-1 min-w-[200px]">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
            <input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="搜索标题、卖家、房号..."
              className="w-full pl-10 pr-10 py-2.5 bg-muted/50 border border-border rounded-xl text-sm text-foreground placeholder:text-muted-foreground/50 focus:outline-none focus:border-primary transition-colors"
            />
            {search && (
              <button
                onClick={() => setSearch("")}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground transition-colors"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            )}
          </div>

          {/* 类型筛选 */}
          <select
            value={filterType}
            onChange={(e) => setFilterType(e.target.value)}
            className="px-3 py-2.5 bg-muted/50 border border-border rounded-xl text-sm text-foreground focus:outline-none focus:border-primary transition-colors min-w-[100px] cursor-pointer"
          >
            <option value="">全部类型</option>
            {marketTypes.map((t: any) => (
              <option key={t.key} value={t.key}>{t.name}</option>
            ))}
          </select>

          {/* 分类筛选 */}
          <select
            value={filterCategory}
            onChange={(e) => setFilterCategory(e.target.value)}
            className="px-3 py-2.5 bg-muted/50 border border-border rounded-xl text-sm text-foreground focus:outline-none focus:border-primary transition-colors min-w-[110px] cursor-pointer"
          >
            <option value="">全部分类</option>
            {marketCategories.map((c: any) => (
              <option key={c.key} value={c.key}>{c.name}</option>
            ))}
          </select>

          {/* 状态筛选 */}
          <select
            value={filterStatus}
            onChange={(e) => setFilterStatus(e.target.value)}
            className="px-3 py-2.5 bg-muted/50 border border-border rounded-xl text-sm text-foreground focus:outline-none focus:border-primary transition-colors min-w-[90px] cursor-pointer"
          >
            <option value="">全部状态</option>
            <option value="active">在售</option>
            <option value="sold">已售</option>
            <option value="removed">已下架</option>
          </select>

          {/* 清除所有筛选 */}
          {(search || filterType || filterCategory || filterStatus) && (
            <button
              onClick={() => { setSearch(""); setFilterType(""); setFilterCategory(""); setFilterStatus(""); }}
              className="px-3 py-2 text-xs text-muted-foreground hover:text-foreground hover:bg-muted rounded-lg transition-colors flex items-center gap-1 flex-shrink-0"
            >
              <X className="w-3 h-3" /> 清除筛选
            </button>
          )}
        </div>
      </div>

      {/* 商品列表 */}
      <div className="bg-card border border-border rounded-2xl overflow-hidden">
        {items.length === 0 ? (
          <div className="text-center py-16 text-muted-foreground">
            <ShoppingBag className="w-12 h-12 mx-auto opacity-20 mb-3" />
            <p className="text-sm">{search || filterType || filterCategory || filterStatus ? "无匹配商品" : "暂无二手交易"}</p>
          </div>
        ) : (
          <div className="divide-y divide-border">
            {items.map((i) => (
              <div key={i.id} className="flex items-center gap-4 px-5 py-4 hover:bg-muted/30 transition-colors">
                <div className="w-11 h-11 rounded-xl bg-amber-500/10 border border-amber-500/20 flex items-center justify-center flex-shrink-0">
                  <ShoppingBag className="w-5 h-5 text-amber-500" />
                </div>
                <div className="flex-1 min-w-0">
                  <h4 className="font-semibold text-sm truncate">{i.title}</h4>
                  <div className="flex items-center gap-3 mt-1.5">
                    <span className="text-xs text-muted-foreground">
                      {i.user?.name} · {i.user?.roomNumber}
                    </span>
                    <span className={`text-[10px] px-1.5 py-0.5 rounded font-medium ${typeColor[i.type] || "bg-muted text-muted-foreground"}`}>
                      {typeLabel[i.type] || i.type}
                    </span>
                    {i.category && (
                      <span className="text-[10px] px-1.5 py-0.5 rounded bg-muted text-muted-foreground">
                        {marketCategories.find((c: any) => c.key === i.category)?.name || i.category}
                      </span>
                    )}
                    {i.price && (
                      <span className="text-xs font-semibold text-primary">¥{i.price}</span>
                    )}
                    <span className={`text-[10px] px-1.5 py-0.5 rounded font-medium ${statusColor[i.status] || ""}`}>
                      {statusLabel[i.status] || i.status}
                    </span>
                    <span className="text-[10px] text-muted-foreground/60">
                      {new Date(i.createdAt).toLocaleDateString("zh-CN")}
                    </span>
                  </div>
                </div>
                <button
                  onClick={() => handleDelete(i.id, i.title)}
                  className="p-2 rounded-lg text-muted-foreground hover:text-destructive hover:bg-destructive/10 transition-all flex-shrink-0"
                  title="删除"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

/* ==================== 分类管理面板 ==================== */

const SCOPE_CONFIG: Record<string, { title: string; desc: string; color: string; iconBg: string }> = {
  forum_type:       { title: "贴吧类型",    desc: "发帖时的类型选项",           color: "text-blue-500",   iconBg: "bg-blue-500/10 border-blue-500/20" },
  forum_category:   { title: "贴吧分类",    desc: "发帖时的分类选项",           color: "text-blue-500",   iconBg: "bg-blue-500/10 border-blue-500/20" },
  market_type:      { title: "二手类型",    desc: "发布二手交易时的类型选项",    color: "text-amber-500",  iconBg: "bg-amber-500/10 border-amber-500/20" },
  market_category:  { title: "二手分类",    desc: "发布二手交易时的分类选项",    color: "text-amber-500",  iconBg: "bg-amber-500/10 border-amber-500/20" },
};

function CategoriesPanel() {
  const [categories, setCategories] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editName, setEditName] = useState("");
  const [newForm, setNewForm] = useState<{ scope: string; name: string; key: string } | null>(null);
  const [creating, setCreating] = useState(false);

  useEffect(() => { fetchCategories(); }, []);

  async function fetchCategories() {
    setLoading(true);
    try {
      const res = await fetch("/api/admin/categories");
      const data = await res.json();
      setCategories(data.categories || []);
    } catch { /* ignore */ }
    setLoading(false);
  }

  // 按 scope 分组
  const grouped: Record<string, any[]> = {};
  for (const c of categories) {
    if (!grouped[c.scope]) grouped[c.scope] = [];
    grouped[c.scope].push(c);
  }

  async function handleCreate() {
    if (!newForm) return;
    if (!newForm.name.trim() || !newForm.key.trim()) {
      toast.error("名称和标识不能为空");
      return;
    }
    setCreating(true);
    const res = await fetch("/api/admin/categories", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ name: newForm.name.trim(), key: newForm.key.trim(), scope: newForm.scope }),
    });
    const data = await res.json();
    if (data.category) {
      setCategories((prev) => [...prev, data.category]);
      setNewForm(null);
      toast.success("添加成功");
    } else {
      toast.error(data.message || "添加失败");
    }
    setCreating(false);
  }

  async function handleUpdate(id: string) {
    if (!editName.trim()) { setEditingId(null); return; }
    const res = await fetch("/api/admin/categories", {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ id, name: editName.trim() }),
    });
    const data = await res.json();
    if (data.category) {
      setCategories((prev) => prev.map((c) => (c.id === id ? data.category : c)));
      toast.success("已更新");
    } else {
      toast.error(data.message || "更新失败");
    }
    setEditingId(null);
  }

  async function handleDelete(cat: any) {
    if (!confirm(`确定要删除「${cat.name}」(${cat.key}) 吗？\n注意：已使用该分类的数据不受影响。`)) return;
    const res = await fetch(`/api/admin/categories?id=${cat.id}`, { method: "DELETE" });
    const data = await res.json();
    if (data.success) {
      setCategories((prev) => prev.filter((c) => c.id !== cat.id));
      toast.success(`已删除「${cat.name}」${data.usageCount ? `（${data.usageCount} 条数据仍保留原有分类值）` : ""}`);
    } else {
      toast.error(data.message || "删除失败");
    }
  }

  function startEdit(cat: any) {
    setEditingId(cat.id);
    setEditName(cat.name);
  }

  function cancelEdit() {
    setEditingId(null);
    setEditName("");
  }

  if (loading) {
    return (
      <div className="flex items-center justify-center h-48">
        <Loader2 className="w-5 h-5 text-primary animate-spin" />
      </div>
    );
  }

  const scopeOrder: string[] = ["forum_type", "forum_category", "market_type", "market_category"];

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
        {scopeOrder.map((scope) => {
          const items = grouped[scope] || [];
          return (
            <StatCard key={scope} value={items.length} label={SCOPE_CONFIG[scope]?.title || scope} color="primary" compact />
          );
        })}
      </div>

      {scopeOrder.map((scope) => {
        const cfg = SCOPE_CONFIG[scope] || { title: scope, desc: "", color: "text-primary", iconBg: "bg-primary/10 border-primary/20" };
        const items = grouped[scope] || [];

        return (
          <div key={scope} className="bg-card border border-border rounded-2xl overflow-hidden">
            {/* 区块头部 */}
            <div className="flex items-center justify-between px-5 py-4 border-b border-border">
              <div>
                <h3 className={`font-semibold text-sm ${cfg.color}`}>{cfg.title}</h3>
                <p className="text-xs text-muted-foreground mt-0.5">{cfg.desc}</p>
              </div>
              <button
                onClick={() => setNewForm({ scope, name: "", key: "" })}
                className="flex items-center gap-1.5 px-3 py-1.5 bg-primary text-primary-foreground rounded-lg text-xs font-medium hover:bg-primary/90 transition-all"
              >
                <Plus className="w-3.5 h-3.5" />
                新增
              </button>
            </div>

            {/* 新增表单 */}
            {newForm?.scope === scope && (
              <div className="px-5 py-4 border-b border-border bg-muted/20 flex flex-wrap items-end gap-3">
                <div className="flex-1 min-w-[120px]">
                  <label className="block text-[10px] text-muted-foreground mb-1">显示名称</label>
                  <input
                    value={newForm.name}
                    onChange={(e) => setNewForm({ ...newForm, name: e.target.value })}
                    placeholder="如：讨论"
                    className="w-full px-3 py-2 bg-card border border-border rounded-lg text-sm text-foreground placeholder:text-muted-foreground/50 focus:outline-none focus:border-primary transition-colors"
                    onKeyDown={(e) => e.key === "Enter" && handleCreate()}
                  />
                </div>
                <div className="flex-1 min-w-[100px]">
                  <label className="block text-[10px] text-muted-foreground mb-1">唯一标识 (英文)</label>
                  <input
                    value={newForm.key}
                    onChange={(e) => setNewForm({ ...newForm, key: e.target.value.toLowerCase().replace(/\s+/g, "_") })}
                    placeholder="如：discussion"
                    className="w-full px-3 py-2 bg-card border border-border rounded-lg text-sm font-mono text-foreground placeholder:text-muted-foreground/50 focus:outline-none focus:border-primary transition-colors"
                    onKeyDown={(e) => e.key === "Enter" && handleCreate()}
                  />
                </div>
                <button
                  onClick={handleCreate}
                  disabled={creating}
                  className="px-4 py-2 bg-primary text-primary-foreground rounded-lg text-xs font-medium hover:bg-primary/90 disabled:opacity-50 transition-all flex items-center gap-1"
                >
                  {creating && <Loader2 className="w-3 h-3 animate-spin" />}
                  确定
                </button>
                <button
                  onClick={() => setNewForm(null)}
                  className="px-3 py-2 text-muted-foreground hover:text-foreground rounded-lg text-xs transition-colors"
                >
                  取消
                </button>
              </div>
            )}

            {/* 分类列表 */}
            {items.length === 0 ? (
              <div className="text-center py-10 text-muted-foreground">
                <Tag className="w-10 h-10 mx-auto opacity-20 mb-2" />
                <p className="text-sm">暂无分类，点击右上角新增</p>
              </div>
            ) : (
              <div className="divide-y divide-border">
                {items.map((cat) => (
                  <div
                    key={cat.id}
                    className="flex items-center gap-4 px-5 py-3 hover:bg-muted/20 transition-colors"
                  >
                    <GripVertical className="w-4 h-4 text-muted-foreground/30 flex-shrink-0" />

                    {/* 名称 - 可编辑 */}
                    <div className="flex-1 min-w-0 flex items-center gap-3">
                      {editingId === cat.id ? (
                        <div className="flex items-center gap-2 flex-1">
                          <input
                            value={editName}
                            onChange={(e) => setEditName(e.target.value)}
                            className="flex-1 px-3 py-1.5 bg-card border border-primary rounded-lg text-sm text-foreground focus:outline-none"
                            autoFocus
                            onKeyDown={(e) => {
                              if (e.key === "Enter") handleUpdate(cat.id);
                              if (e.key === "Escape") cancelEdit();
                            }}
                          />
                          <button
                            onClick={() => handleUpdate(cat.id)}
                            className="p-1.5 rounded-md text-emerald-500 hover:bg-emerald-500/10 transition-all"
                          >
                            <Check className="w-3.5 h-3.5" />
                          </button>
                          <button
                            onClick={cancelEdit}
                            className="p-1.5 rounded-md text-muted-foreground hover:text-foreground hover:bg-muted transition-all"
                          >
                            <X className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      ) : (
                        <>
                          <span className="font-medium text-sm">{cat.name}</span>
                          <button
                            onClick={() => startEdit(cat)}
                            className="p-1 rounded-md text-muted-foreground/40 hover:text-primary hover:bg-primary/10 transition-all opacity-0 group-hover:opacity-100"
                            title="编辑名称"
                          >
                            <Edit3 className="w-3 h-3" />
                          </button>
                        </>
                      )}
                    </div>

                    {/* 标识 key */}
                    <span className="text-xs font-mono text-muted-foreground bg-muted/50 px-2 py-0.5 rounded flex-shrink-0">
                      {cat.key}
                    </span>

                    {/* 操作 */}
                    {editingId !== cat.id && (
                      <div className="flex items-center gap-1 flex-shrink-0">
                        <button
                          onClick={() => startEdit(cat)}
                          className="p-1.5 rounded-md text-muted-foreground hover:text-primary hover:bg-primary/10 transition-all"
                          title="编辑"
                        >
                          <Edit3 className="w-3.5 h-3.5" />
                        </button>
                        <button
                          onClick={() => handleDelete(cat)}
                          className="p-1.5 rounded-md text-muted-foreground hover:text-destructive hover:bg-destructive/10 transition-all"
                          title="删除"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    )}
                  </div>
                ))}
              </div>
            )}
          </div>
        );
      })}
    </div>
  );
}

/* ==================== 统计卡片 ==================== */

function StatCard({
  value,
  label,
  color,
  compact,
}: {
  value: number;
  label: string;
  color: "primary" | "emerald" | "destructive" | "amber";
  compact?: boolean;
}) {
  const colorMap = {
    primary: "text-primary",
    emerald: "text-emerald-500",
    destructive: "text-destructive",
    amber: "text-amber-500",
  };

  return (
    <div className={`bg-card border border-border rounded-xl text-center ${compact ? "px-3 py-2.5" : "p-4"}`}>
      <p className={`${compact ? "text-lg" : "text-2xl"} font-bold ${colorMap[color]}`}>{value}</p>
      <p className={`${compact ? "text-[10px]" : "text-[10px]"} text-muted-foreground mt-0.5`}>{label}</p>
    </div>
  );
}
