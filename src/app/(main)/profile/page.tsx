"use client";

import { useState, useEffect, useRef } from "react";
import { useSession } from "next-auth/react";
import QRCodeLib from "qrcode";
import {
  User,
  Home,
  Clock,
  Copy,
  Share2,
  RefreshCw,
  Loader2,
  Link as LinkIcon,
  Users as UsersIcon,
  Shield,
  Key,
  Eye,
  EyeOff,
  CheckCircle2,
  UserPlus,
  Hash,
  CalendarDays,
  Sparkles,
  QrCode,
  Download,
} from "lucide-react";
import toast from "react-hot-toast";

const ROLE_MAP: Record<string, { label: string; color: string; bg: string }> = {
  admin: { label: "管理员", color: "text-amber-600", bg: "bg-amber-100" },
  committee: { label: "业委会", color: "text-blue-600", bg: "bg-blue-100" },
  property: { label: "物业", color: "text-violet-600", bg: "bg-violet-100" },
  resident: { label: "居民", color: "text-emerald-600", bg: "bg-emerald-100" },
};

export default function ProfilePage() {
  const { data: session } = useSession();
  const user = session?.user as any;
  const [inviteData, setInviteData] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  // Password state
  const [oldPassword, setOldPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [showOld, setShowOld] = useState(false);
  const [showNew, setShowNew] = useState(false);
  const [changingPwd, setChangingPwd] = useState(false);
  const [qrCodeDataUrl, setQrCodeDataUrl] = useState<string>("");
  const qrRef = useRef<HTMLImageElement>(null);

  // Nickname state
  const [newName, setNewName] = useState("");
  const [changingName, setChangingName] = useState(false);

  // 生成二维码
  async function generateQRCode(link: string) {
    try {
      const dataUrl = await QRCodeLib.toDataURL(link, {
        width: 280,
        margin: 2,
        color: { dark: "#000000", light: "#ffffff" },
      });
      setQrCodeDataUrl(dataUrl);
    } catch {
      // 静默失败
    }
  }

  useEffect(() => {
    fetch("/api/invite")
      .then((r) => r.json())
      .then((data) => {
        setInviteData(data);
        setLoading(false);
        if (data?.inviteCode?.link && !data.inviteCode.isExpired) {
          generateQRCode(data.inviteCode.link);
        }
      })
      .catch(() => setLoading(false));
  }, []);

  // 邀请数据变化时生成二维码
  useEffect(() => {
    if (inviteData?.inviteCode?.link && !inviteData.inviteCode.isExpired) {
      generateQRCode(inviteData.inviteCode.link);
    } else {
      setQrCodeDataUrl("");
    }
  }, [inviteData?.inviteCode?.link]);

  function downloadQRCode() {
    if (!qrCodeDataUrl) return;
    const link = document.createElement("a");
    link.href = qrCodeDataUrl;
    link.download = `汤臣一品-邀请二维码.png`;
    link.click();
    toast.success("二维码已下载");
  }

  async function generateInvite() {
    const res = await fetch("/api/invite", { method: "POST" });
    const data = await res.json();
    if (data.code) {
      setInviteData({
        inviteCode: {
          code: data.code,
          expiresAt: data.expiresAt,
          isExpired: false,
          link: data.link,
        },
        invitedUsers: inviteData?.invitedUsers || [],
      });
      toast.success("邀请链接已生成");
    } else {
      toast.error("生成失败");
    }
  }

  async function copyLink(link: string) {
    try {
      // 优先用现代 Clipboard API（HTTPS 或 localhost 下可用）
      if (navigator.clipboard && window.isSecureContext) {
        await navigator.clipboard.writeText(link);
        toast.success("链接已复制");
        return;
      }
      // HTTP 环境下的 fallback：临时 textarea + execCommand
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
      if (ok) {
        toast.success("链接已复制");
      } else {
        toast.error("复制失败，请手动复制");
      }
    } catch {
      toast.error("复制失败，请手动复制");
    }
  }

  function getTimeLeft(expiresAt: string) {
    const remaining = new Date(expiresAt).getTime() - Date.now();
    if (remaining <= 0) return { text: "已过期", expired: true };
    const hours = Math.floor(remaining / 3600000);
    const minutes = Math.floor((remaining % 3600000) / 60000);
    return { text: `${hours}小时${minutes}分钟后过期`, expired: false };
  }

  async function handleChangePassword() {
    if (!oldPassword) return toast.error("请输入旧密码");
    if (!newPassword) return toast.error("请输入新密码");
    if (newPassword.length < 6) return toast.error("新密码至少6位");

    setChangingPwd(true);
    const res = await fetch("/api/profile/password", {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ oldPassword, newPassword }),
    });
    const data = await res.json();
    if (res.ok) {
      toast.success("密码修改成功");
      setOldPassword("");
      setNewPassword("");
    } else {
      toast.error(data.message || "修改失败");
    }
    setChangingPwd(false);
  }

  async function handleChangeName() {
    const trimmed = newName.trim();
    if (!trimmed) return toast.error("请输入新昵称");
    if (trimmed.length < 2 || trimmed.length > 12) return toast.error("昵称长度需为 2-12 字");
    if (trimmed === user.name) return toast.error("新昵称与当前相同");

    setChangingName(true);
    try {
      const res = await fetch("/api/profile/name", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ newName: trimmed }),
      });
      const data = await res.json();
      if (res.ok) {
        toast.success("昵称已更新，重新登录后完全生效");
        setNewName("");
        // 刷新页面以更新 session（NextAuth JWT 需重新签发）
        setTimeout(() => window.location.reload(), 1200);
      } else {
        toast.error(data.message || "修改失败");
      }
    } catch {
      toast.error("网络错误");
    } finally {
      setChangingName(false);
    }
  }

  if (!user) return null;

  const roleInfo = ROLE_MAP[user.role] || ROLE_MAP.resident;

  return (
    <div className="space-y-6">
      {/* ===== 个人信息头部 ===== */}
      <div className="relative overflow-hidden rounded-3xl bg-card border border-border">
        {/* 装饰背景 */}
        <div className="absolute inset-0 bg-gradient-to-br from-primary/8 via-primary/3 to-transparent" />
        <div className="absolute top-0 right-0 w-64 h-64 bg-primary/5 rounded-full -translate-y-1/2 translate-x-1/2 blur-3xl" />
        <div className="absolute bottom-0 left-1/2 w-48 h-48 bg-amber-500/5 rounded-full translate-y-1/2 blur-3xl" />

        <div className="relative p-6 sm:p-8">
          <div className="flex flex-col sm:flex-row sm:items-center gap-6">
            {/* 头像 */}
            <div className="relative flex-shrink-0">
              <div className="w-24 h-24 rounded-2xl bg-gradient-to-br from-primary/20 to-primary/5 border-2 border-primary/10 flex items-center justify-center shadow-lg shadow-primary/5">
                <User className="w-12 h-12 text-primary" />
              </div>
              <div className="absolute -bottom-1 -right-1 w-7 h-7 rounded-full bg-emerald-500 border-2 border-card flex items-center justify-center">
                <CheckCircle2 className="w-3.5 h-3.5 text-white" />
              </div>
            </div>

            {/* 主体信息 */}
            <div className="flex-1 min-w-0">
              <div className="flex items-center gap-3 flex-wrap">
                <h1 className="text-2xl font-bold tracking-tight">{user.name}</h1>
                <span className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-medium ${roleInfo.color} ${roleInfo.bg}`}>
                  <Shield className="w-3 h-3" />
                  {roleInfo.label}
                </span>
              </div>

              <div className="flex flex-wrap items-center gap-4 mt-3 text-sm text-muted-foreground">
                <div className="flex items-center gap-1.5">
                  <div className="w-8 h-8 rounded-xl bg-primary/8 flex items-center justify-center">
                    <Home className="w-4 h-4 text-primary" />
                  </div>
                  <div>
                    <p className="text-[10px] uppercase tracking-wider opacity-60">房号</p>
                    <p className="font-medium text-foreground">{user.roomNumber || "管理员"}</p>
                  </div>
                </div>

                <div className="flex items-center gap-1.5">
                  <div className="w-8 h-8 rounded-xl bg-primary/8 flex items-center justify-center">
                    <CalendarDays className="w-4 h-4 text-primary" />
                  </div>
                  <div>
                    <p className="text-[10px] uppercase tracking-wider opacity-60">加入时间</p>
                    <p className="font-medium text-foreground">
                      {user.createdAt ? new Date(user.createdAt).toLocaleDateString("zh-CN") : "—"}
                    </p>
                  </div>
                </div>

                {inviteData?.invitedUsers && (
                  <div className="flex items-center gap-1.5">
                    <div className="w-8 h-8 rounded-xl bg-primary/8 flex items-center justify-center">
                      <UserPlus className="w-4 h-4 text-primary" />
                    </div>
                    <div>
                      <p className="text-[10px] uppercase tracking-wider opacity-60">已邀请</p>
                      <p className="font-medium text-foreground">{inviteData.invitedUsers.length} 人</p>
                    </div>
                  </div>
                )}
              </div>
            </div>

            {/* 右侧装饰 - 只在大屏显示 */}
            <div className="hidden lg:flex flex-shrink-0 items-center gap-2">
              <div className="w-12 h-12 rounded-xl bg-amber-100 flex items-center justify-center">
                <Sparkles className="w-6 h-6 text-amber-600" />
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* ===== 双栏布局：邀请区（占满宽度）===== */}
      <div className="grid grid-cols-1 gap-6 items-stretch">
        {/* 邀请链接 & 已邀请邻居 */}
        <div className="flex flex-col gap-6 h-full">
          <div className="bg-card border border-border rounded-2xl overflow-hidden flex-1 flex flex-col">
            {/* 区域标题 */}
            <div className="px-6 py-4 border-b border-border bg-muted/30 flex items-center justify-between">
              <div className="flex items-center gap-2.5">
                <div className="w-8 h-8 rounded-xl bg-gradient-to-br from-primary to-primary/70 flex items-center justify-center shadow-sm">
                  <Share2 className="w-4 h-4 text-primary-foreground" />
                </div>
                <div>
                  <h3 className="font-semibold text-sm">邀请链接 & 二维码</h3>
                  <p className="text-xs text-muted-foreground">分享给邻居加入社区</p>
                </div>
              </div>
              {inviteData?.inviteCode && !inviteData.inviteCode.isExpired && (
                <button
                  onClick={generateInvite}
                  className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium text-muted-foreground hover:text-primary hover:bg-primary/5 transition-all"
                >
                  <RefreshCw className="w-3.5 h-3.5" />
                  重新生成
                </button>
              )}
            </div>

            <div className="p-6 flex-1 flex flex-col justify-center">
              {inviteData?.inviteCode && !inviteData.inviteCode.isExpired ? (
                <div className="flex flex-col sm:flex-row gap-5">
                  {/* 左侧：链接信息 */}
                  <div className="flex-1 space-y-4 min-w-0">
                    {/* 链接展示+复制 */}
                    <div className="flex items-center gap-3 p-3 bg-muted/30 rounded-xl border border-border">
                      <LinkIcon className="w-4 h-4 text-primary flex-shrink-0" />
                      <code className="text-xs text-foreground flex-1 truncate font-mono select-all">
                        {inviteData.inviteCode.link}
                      </code>
                      <button
                        onClick={() => copyLink(inviteData.inviteCode.link)}
                        className="flex items-center gap-1 px-3 py-1.5 rounded-lg bg-primary text-primary-foreground text-xs font-medium hover:bg-primary/90 transition-all flex-shrink-0"
                      >
                        <Copy className="w-3.5 h-3.5" />
                        复制
                      </button>
                    </div>

                    {/* 邀请码 */}
                    <div className="flex items-center gap-2 p-2.5 rounded-xl bg-muted/20">
                      <Hash className="w-4 h-4 text-muted-foreground" />
                      <span className="text-xs text-muted-foreground">邀请码：</span>
                      <code className="text-sm font-bold text-primary tracking-wider select-all">
                        {inviteData.inviteCode.code}
                      </code>
                    </div>

                    {/* 倒计时 */}
                    <div className="flex items-center gap-2 text-xs">
                      {getTimeLeft(inviteData.inviteCode.expiresAt).expired ? (
                        <span className="text-destructive flex items-center gap-1">
                          <Clock className="w-3.5 h-3.5" />
                          已过期
                        </span>
                      ) : (
                        <span className="text-muted-foreground flex items-center gap-1">
                          <Clock className="w-3.5 h-3.5" />
                          {getTimeLeft(inviteData.inviteCode.expiresAt).text}
                        </span>
                      )}
                    </div>
                  </div>

                  {/* 右侧：二维码 */}
                  <div className="flex-shrink-0 flex flex-col items-center gap-2">
                    <div className="bg-white rounded-xl p-2.5 border-2 border-border shadow-sm">
                      {qrCodeDataUrl ? (
                        <img
                          ref={qrRef}
                          src={qrCodeDataUrl}
                          alt="邀请二维码"
                          className="w-[140px] h-[140px] rounded-lg"
                        />
                      ) : (
                        <div className="w-[140px] h-[140px] rounded-lg bg-muted flex items-center justify-center">
                          <Loader2 className="w-6 h-6 text-muted-foreground animate-spin" />
                        </div>
                      )}
                    </div>
                    <button
                      onClick={downloadQRCode}
                      disabled={!qrCodeDataUrl}
                      className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs text-muted-foreground hover:text-primary hover:bg-primary/5 transition-all disabled:opacity-40"
                    >
                      <Download className="w-3.5 h-3.5" />
                      下载二维码
                    </button>
                  </div>
                </div>
              ) : (
                <div className="text-center py-8">
                  <div className="w-16 h-16 mx-auto mb-4 rounded-2xl bg-muted flex items-center justify-center">
                    <Share2 className="w-8 h-8 text-muted-foreground" />
                  </div>
                  {inviteData?.inviteCode?.isExpired && (
                    <p className="text-sm text-muted-foreground mb-4">邀请链接已过期，重新生成一个吧</p>
                  )}
                  {!inviteData?.inviteCode && (
                    <p className="text-sm text-muted-foreground mb-4">生成邀请链接，邀请邻居加入社区</p>
                  )}
                  <button
                    onClick={generateInvite}
                    className="inline-flex items-center gap-2 px-5 py-3 bg-primary text-primary-foreground rounded-xl text-sm font-medium hover:bg-primary/90 transition-all shadow-sm shadow-primary/20"
                  >
                    <RefreshCw className="w-4 h-4" />
                    生成邀请链接
                  </button>
                </div>
              )}
            </div>
          </div>

        </div>
      </div>

      {/* ===== 双栏：修改昵称 | 修改密码 ===== */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 items-stretch">
        {/* 修改昵称 */}
        <div className="bg-card border border-border rounded-2xl overflow-hidden">
          <div className="px-6 py-4 border-b border-border bg-muted/30">
            <div className="flex items-center gap-2.5">
              <div className="w-8 h-8 rounded-xl bg-gradient-to-br from-emerald-500 to-emerald-400 flex items-center justify-center shadow-sm">
                <User className="w-4 h-4 text-white" />
              </div>
              <div>
                <h3 className="font-semibold text-sm">修改昵称</h3>
                <p className="text-xs text-muted-foreground">每月仅可修改一次，昵称唯一不可重复</p>
              </div>
            </div>
          </div>

          <div className="p-6">
            <div className="space-y-4">
              <div className="flex items-center gap-3 p-3 rounded-xl bg-muted/30">
                <span className="text-xs text-muted-foreground">当前昵称：</span>
                <span className="text-sm font-medium">{user.name}</span>
                {(() => {
                  const updatedAt = (user as any).nameUpdatedAt;
                  if (!updatedAt) return <span className="text-xs text-emerald-500 ml-auto">从未修改</span>;
                  const daysLeft = 30 - Math.floor((Date.now() - new Date(updatedAt).getTime()) / (24 * 60 * 60 * 1000));
                  if (daysLeft > 0) {
                    return <span className="text-xs text-amber-500 ml-auto">距下次可改：{daysLeft} 天后</span>;
                  }
                  return <span className="text-xs text-emerald-500 ml-auto">现在可以修改</span>;
                })()}
              </div>

              <div>
                <label className="block text-xs font-medium text-muted-foreground mb-1.5">新昵称</label>
                <input
                  value={newName}
                  onChange={(e) => setNewName(e.target.value)}
                  placeholder="2-12 字，不可与他人重复"
                  maxLength={12}
                  className="w-full px-4 py-3 bg-muted/50 border border-border rounded-xl text-sm focus:outline-none focus:border-primary focus:ring-2 focus:ring-primary/10 transition-all"
                />
              </div>

              <button
                onClick={handleChangeName}
                disabled={changingName || !newName.trim()}
                className="w-full flex items-center justify-center gap-2 px-4 py-3.5 bg-gradient-to-r from-emerald-500 to-emerald-600 text-white rounded-xl text-sm font-medium hover:from-emerald-600 hover:to-emerald-700 disabled:opacity-50 transition-all shadow-sm shadow-emerald-500/20"
              >
                {changingName ? (
                  <>
                    <Loader2 className="w-4 h-4 animate-spin" />
                    修改中...
                  </>
                ) : (
                  <>
                    <User className="w-4 h-4" />
                    更新昵称
                  </>
                )}
              </button>
            </div>
          </div>
        </div>

        {/* 修改密码 */}
        <div className="bg-card border border-border rounded-2xl overflow-hidden">
          <div className="px-6 py-4 border-b border-border bg-muted/30">
            <div className="flex items-center gap-2.5">
              <div className="w-8 h-8 rounded-xl bg-gradient-to-br from-amber-500 to-amber-400 flex items-center justify-center shadow-sm">
                <Key className="w-4 h-4 text-white" />
              </div>
              <div>
                <h3 className="font-semibold text-sm">修改密码</h3>
                <p className="text-xs text-muted-foreground">保障账号安全</p>
              </div>
            </div>
          </div>

          <div className="p-6">
            <div className="space-y-4">
              {/* 旧密码 */}
              <div>
                <label className="block text-xs font-medium text-muted-foreground mb-1.5">当前密码</label>
                <div className="relative">
                  <input
                    type={showOld ? "text" : "password"}
                    value={oldPassword}
                    onChange={(e) => setOldPassword(e.target.value)}
                    placeholder="输入当前密码"
                    className="w-full pl-4 pr-12 py-3 bg-muted/50 border border-border rounded-xl text-sm focus:outline-none focus:border-primary focus:ring-2 focus:ring-primary/10 transition-all"
                  />
                  <button
                    type="button"
                    onClick={() => setShowOld(!showOld)}
                    className="absolute right-3 top-1/2 -translate-y-1/2 p-1.5 rounded-lg hover:bg-muted transition-colors"
                  >
                    {showOld ? <EyeOff className="w-4 h-4 text-muted-foreground" /> : <Eye className="w-4 h-4 text-muted-foreground" />}
                  </button>
                </div>
              </div>

              {/* 新密码 */}
              <div>
                <label className="block text-xs font-medium text-muted-foreground mb-1.5">新密码</label>
                <div className="relative">
                  <input
                    type={showNew ? "text" : "password"}
                    value={newPassword}
                    onChange={(e) => setNewPassword(e.target.value)}
                    placeholder="至少6位字符"
                    className="w-full pl-4 pr-12 py-3 bg-muted/50 border border-border rounded-xl text-sm focus:outline-none focus:border-primary focus:ring-2 focus:ring-primary/10 transition-all"
                  />
                  <button
                    type="button"
                    onClick={() => setShowNew(!showNew)}
                    className="absolute right-3 top-1/2 -translate-y-1/2 p-1.5 rounded-lg hover:bg-muted transition-colors"
                  >
                    {showNew ? <EyeOff className="w-4 h-4 text-muted-foreground" /> : <Eye className="w-4 h-4 text-muted-foreground" />}
                  </button>
                </div>
                {newPassword && newPassword.length < 6 && (
                  <p className="text-xs text-destructive mt-1.5 ml-1">密码长度至少6位</p>
                )}
              </div>

              <button
                onClick={handleChangePassword}
                disabled={changingPwd}
                className="w-full flex items-center justify-center gap-2 px-4 py-3.5 bg-gradient-to-r from-amber-500 to-amber-600 text-white rounded-xl text-sm font-medium hover:from-amber-600 hover:to-amber-700 disabled:opacity-50 transition-all shadow-sm shadow-amber-500/20"
              >
                {changingPwd ? (
                  <>
                    <Loader2 className="w-4 h-4 animate-spin" />
                    修改中...
                  </>
                ) : (
                  <>
                    <Key className="w-4 h-4" />
                    更新密码
                  </>
                )}
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* ===== 已邀请的邻居（放在最底部，高度自适应） ===== */}
      {inviteData?.invitedUsers?.length > 0 && (
        <div className="bg-card border border-border rounded-2xl overflow-hidden">
          <div className="px-6 py-4 border-b border-border bg-muted/30 flex items-center justify-between">
            <div className="flex items-center gap-2.5">
              <div className="w-8 h-8 rounded-xl bg-gradient-to-br from-emerald-500 to-emerald-400 flex items-center justify-center shadow-sm">
                <UsersIcon className="w-4 h-4 text-white" />
              </div>
              <div>
                <h3 className="font-semibold text-sm">已邀请的邻居</h3>
                <p className="text-xs text-muted-foreground">共 {inviteData.invitedUsers.length} 位</p>
              </div>
            </div>
          </div>

          <div className="p-4">
            {/* 表头 */}
            <div className="hidden sm:grid grid-cols-12 gap-3 px-3 pb-2 mb-2 border-b border-border text-[11px] uppercase tracking-wider text-muted-foreground">
              <div className="col-span-2 sm:col-span-1">序号</div>
              <div className="col-span-6 sm:col-span-7">昵称</div>
              <div className="col-span-4 sm:col-span-4 text-right">注册日期</div>
            </div>
            {/* 数据行 */}
            <div className="space-y-2">
              {inviteData.invitedUsers.map((u: any, idx: number) => (
                <div
                  key={u.id}
                  className="grid grid-cols-12 gap-3 items-center px-3 py-2.5 rounded-xl bg-muted/20 hover:bg-muted/40 transition-colors"
                >
                  <div className="col-span-2 sm:col-span-1 flex items-center">
                    <span className="w-6 h-6 rounded-full bg-muted border border-border flex items-center justify-center text-[10px] text-muted-foreground font-medium">
                      {idx + 1}
                    </span>
                  </div>
                  <div className="col-span-6 sm:col-span-7 flex items-center gap-2 min-w-0">
                    <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-primary/20 to-primary/5 border border-primary/10 flex items-center justify-center flex-shrink-0">
                      <User className="w-4 h-4 text-primary" />
                    </div>
                    <p className="text-sm font-medium truncate">{u.name}</p>
                  </div>
                  <div className="col-span-4 sm:col-span-4 text-right">
                    <span className="text-[11px] text-muted-foreground">
                      {new Date(u.createdAt).toLocaleDateString("zh-CN")}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
