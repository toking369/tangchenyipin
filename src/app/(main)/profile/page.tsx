"use client";

import { useState, useEffect, useRef, useCallback } from "react";
import { useSession } from "next-auth/react";
import QRCodeLib from "qrcode";
import {
  User,
  Home,
  Clock,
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
  Download,
  Pencil,
  Lock,
  X,
  Share2,
  Sparkles,
} from "lucide-react";
import toast from "react-hot-toast";

const ROLE_MAP: Record<
  string,
  { label: string; color: string; bg: string; ring: string }
> = {
  admin: {
    label: "管理员",
    color: "text-amber-600 dark:text-amber-400",
    bg: "bg-amber-500/10",
    ring: "ring-amber-500/30",
  },
  committee: {
    label: "业委会",
    color: "text-blue-600 dark:text-blue-400",
    bg: "bg-blue-500/10",
    ring: "ring-blue-500/30",
  },
  property: {
    label: "物业",
    color: "text-violet-600 dark:text-violet-400",
    bg: "bg-violet-500/10",
    ring: "ring-violet-500/30",
  },
  resident: {
    label: "居民",
    color: "text-emerald-600 dark:text-emerald-400",
    bg: "bg-emerald-500/10",
    ring: "ring-emerald-500/30",
  },
};

// 头像渐变色(按名称稳定映射)
const AVATAR_GRADIENTS = [
  "from-amber-500 to-orange-500",
  "from-rose-500 to-pink-500",
  "from-blue-500 to-cyan-500",
  "from-emerald-500 to-teal-500",
  "from-violet-500 to-purple-500",
  "from-yellow-500 to-amber-500",
  "from-fuchsia-500 to-pink-500",
  "from-indigo-500 to-blue-500",
  "from-teal-500 to-green-500",
  "from-orange-500 to-red-500",
];

function avatarGradient(name: string) {
  let sum = 0;
  for (let i = 0; i < name.length; i++) sum += name.charCodeAt(i);
  return AVATAR_GRADIENTS[sum % AVATAR_GRADIENTS.length];
}

// ============ 通用弹窗 ============
function Modal({
  open,
  onClose,
  title,
  icon: Icon,
  children,
}: {
  open: boolean;
  onClose: () => void;
  title: string;
  icon?: any;
  children: React.ReactNode;
}) {
  useEffect(() => {
    if (!open) return;
    function onKey(e: KeyboardEvent) {
      if (e.key === "Escape") onClose();
    }
    document.addEventListener("keydown", onKey);
    document.body.style.overflow = "hidden";
    return () => {
      document.removeEventListener("keydown", onKey);
      document.body.style.overflow = "";
    };
  }, [open, onClose]);

  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm animate-in fade-in"
      onClick={onClose}
    >
      <div
        className="relative w-full max-w-md bg-card border border-border rounded-2xl shadow-2xl animate-in zoom-in-95"
        onClick={(e) => e.stopPropagation()}
      >
        <header className="flex items-center justify-between px-5 py-4 border-b border-border">
          <div className="flex items-center gap-2.5">
            {Icon && (
              <div className="w-9 h-9 rounded-xl bg-primary/10 border border-primary/20 flex items-center justify-center">
                <Icon className="w-[18px] h-[18px] text-primary" />
              </div>
            )}
            <h3 className="font-semibold">{title}</h3>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 rounded-lg text-muted-foreground hover:text-foreground hover:bg-muted/60 transition-colors"
          >
            <X className="w-4 h-4" />
          </button>
        </header>
        <div className="p-5">{children}</div>
      </div>
    </div>
  );
}

// ============ 修改昵称弹窗 ============
function EditNameDialog({
  open,
  onClose,
  currentName,
  daysLeft,
  onSuccess,
}: {
  open: boolean;
  onClose: () => void;
  currentName: string;
  daysLeft: number | null;
  onSuccess: () => void;
}) {
  const [newName, setNewName] = useState("");
  const [loading, setLoading] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (open) {
      setNewName("");
      setTimeout(() => inputRef.current?.focus(), 100);
    }
  }, [open]);

  const canChange = daysLeft === null || daysLeft <= 0;
  const trimmed = newName.trim();
  const validLength = trimmed.length >= 2 && trimmed.length <= 12;
  const isSame = trimmed === currentName;
  const canSubmit = canChange && validLength && !isSame && !loading;

  async function handleSubmit() {
    if (!canSubmit) return;
    setLoading(true);
    try {
      const res = await fetch("/api/profile/name", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ newName: trimmed }),
      });
      const data = await res.json();
      if (res.ok) {
        toast.success("昵称已更新,正在刷新...");
        onSuccess();
        onClose();
      } else {
        toast.error(data.message || "修改失败");
      }
    } catch {
      toast.error("网络错误");
    } finally {
      setLoading(false);
    }
  }

  return (
    <Modal open={open} onClose={onClose} title="修改昵称" icon={Pencil}>
      <div className="space-y-4">
        {/* 当前昵称 */}
        <div className="flex items-center justify-between px-3 py-2 bg-muted/40 rounded-lg border border-border">
          <div className="flex items-center gap-2">
            <span className="text-xs text-muted-foreground">当前昵称</span>
            <span className="text-sm font-medium">{currentName}</span>
          </div>
          <span
            className={`text-[11px] px-2 py-0.5 rounded-md ${
              canChange
                ? "bg-emerald-500/10 text-emerald-500"
                : "bg-amber-500/10 text-amber-500"
            }`}
          >
            {daysLeft === null
              ? "从未修改"
              : daysLeft > 0
              ? `${daysLeft} 天后可改`
              : "现在可改"}
          </span>
        </div>

        {/* 提示 */}
        <p className="text-xs text-muted-foreground flex items-start gap-1.5">
          <Sparkles className="w-3.5 h-3.5 mt-0.5 text-primary flex-shrink-0" />
          <span>
            昵称长度需为 <b className="text-foreground">2-12 字</b>
            ,修改后立即生效,30 天内仅可修改一次。
          </span>
        </p>

        {/* 输入框 */}
        <div>
          <input
            ref={inputRef}
            value={newName}
            onChange={(e) => setNewName(e.target.value)}
            placeholder="请输入新昵称"
            maxLength={12}
            disabled={!canChange || loading}
            onKeyDown={(e) => {
              if (e.key === "Enter" && canSubmit) handleSubmit();
            }}
            className="w-full px-3 py-2.5 bg-muted/40 border border-border rounded-lg text-sm focus:outline-none focus:border-primary focus:ring-2 focus:ring-primary/10 transition-all disabled:opacity-50"
          />
          <div className="flex items-center justify-between mt-1.5 text-[11px]">
            <span
              className={
                trimmed.length === 0
                  ? "text-muted-foreground"
                  : validLength
                  ? "text-emerald-500"
                  : "text-destructive"
              }
            >
              {trimmed.length === 0
                ? " "
                : validLength
                ? "✓ 长度合规"
                : trimmed.length < 2
                ? "昵称过短(至少 2 字)"
                : "昵称过长(最多 12 字)"}
            </span>
            <span className="text-muted-foreground">{trimmed.length} / 12</span>
          </div>
        </div>

        {/* 按钮组 */}
        <div className="flex gap-2 pt-2">
          <button
            onClick={onClose}
            disabled={loading}
            className="flex-1 px-3 py-2.5 bg-muted/40 border border-border rounded-lg text-sm font-medium hover:bg-muted/60 disabled:opacity-50 transition-all"
          >
            取消
          </button>
          <button
            onClick={handleSubmit}
            disabled={!canSubmit}
            className="flex-1 flex items-center justify-center gap-1.5 px-3 py-2.5 bg-primary text-primary-foreground rounded-lg text-sm font-medium hover:bg-primary/90 disabled:opacity-50 transition-all"
          >
            {loading ? (
              <>
                <Loader2 className="w-3.5 h-3.5 animate-spin" />
                保存中...
              </>
            ) : (
              "确认修改"
            )}
          </button>
        </div>
      </div>
    </Modal>
  );
}

// ============ 修改密码弹窗 ============
function EditPasswordDialog({
  open,
  onClose,
  onSuccess,
}: {
  open: boolean;
  onClose: () => void;
  onSuccess: () => void;
}) {
  const [oldPassword, setOldPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [showOld, setShowOld] = useState(false);
  const [showNew, setShowNew] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (open) {
      setOldPassword("");
      setNewPassword("");
      setConfirmPassword("");
    }
  }, [open]);

  const passwordStrength = (() => {
    const p = newPassword;
    if (!p) return { level: 0, text: "", color: "" };
    let level = 0;
    if (p.length >= 6) level++;
    if (p.length >= 10) level++;
    if (/[A-Z]/.test(p) && /[a-z]/.test(p)) level++;
    if (/[0-9]/.test(p)) level++;
    if (/[^A-Za-z0-9]/.test(p)) level++;
    const map = [
      { text: "请输入新密码", color: "bg-muted" },
      { text: "弱", color: "bg-rose-500" },
      { text: "较弱", color: "bg-orange-500" },
      { text: "中等", color: "bg-amber-500" },
      { text: "良好", color: "bg-emerald-500" },
      { text: "强", color: "bg-emerald-500" },
    ];
    return { level, ...map[Math.min(level, 5)] };
  })();

  const validLength = newPassword.length >= 6;
  const passwordMatch = newPassword === confirmPassword && confirmPassword.length > 0;
  const differentFromOld = newPassword.length > 0 && newPassword !== oldPassword;
  const canSubmit =
    oldPassword.length > 0 && validLength && passwordMatch && differentFromOld && !loading;

  async function handleSubmit() {
    if (!canSubmit) return;
    setLoading(true);
    try {
      const res = await fetch("/api/profile/password", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ oldPassword, newPassword }),
      });
      const data = await res.json();
      if (res.ok) {
        toast.success("密码修改成功");
        onSuccess();
        onClose();
      } else {
        toast.error(data.message || "修改失败");
      }
    } catch {
      toast.error("网络错误");
    } finally {
      setLoading(false);
    }
  }

  return (
    <Modal open={open} onClose={onClose} title="修改密码" icon={Lock}>
      <div className="space-y-4">
        {/* 当前密码 */}
        <PasswordInput
          label="当前密码"
          value={oldPassword}
          onChange={setOldPassword}
          show={showOld}
          onToggleShow={() => setShowOld(!showOld)}
          placeholder="请输入当前密码"
          disabled={loading}
        />

        {/* 新密码 */}
        <div>
          <PasswordInput
            label="新密码"
            value={newPassword}
            onChange={setNewPassword}
            show={showNew}
            onToggleShow={() => setShowNew(!showNew)}
            placeholder="至少 6 位"
            disabled={loading}
          />
          {/* 强度指示器 */}
          {newPassword && (
            <div className="mt-2 space-y-1.5">
              <div className="flex gap-1">
                {[1, 2, 3, 4, 5].map((i) => (
                  <div
                    key={i}
                    className={`h-1 flex-1 rounded-full transition-all ${
                      i <= passwordStrength.level
                        ? passwordStrength.color
                            .replace("bg-", "bg-")
                            .replace("-500", "-500")
                        : "bg-muted"
                    } ${
                      i <= passwordStrength.level
                        ? passwordStrength.color
                        : "bg-muted"
                    }`}
                  />
                ))}
              </div>
              <div className="flex items-center justify-between text-[11px]">
                <span className="text-muted-foreground">
                  密码强度:
                  <span
                    className={`ml-1 font-medium ${
                      passwordStrength.level <= 1
                        ? "text-rose-500"
                        : passwordStrength.level <= 3
                        ? "text-amber-500"
                        : "text-emerald-500"
                    }`}
                  >
                    {passwordStrength.text}
                  </span>
                </span>
                <span
                  className={
                    validLength ? "text-emerald-500" : "text-muted-foreground"
                  }
                >
                  {validLength ? "✓ 长度合规" : "≥ 6 位"}
                </span>
              </div>
            </div>
          )}
        </div>

        {/* 确认密码 */}
        <PasswordInput
          label="确认新密码"
          value={confirmPassword}
          onChange={setConfirmPassword}
          show={showConfirm}
          onToggleShow={() => setShowConfirm(!showConfirm)}
          placeholder="再次输入新密码"
          disabled={loading}
        />
        {confirmPassword && !passwordMatch && (
          <p className="text-[11px] text-destructive -mt-2">两次输入的密码不一致</p>
        )}
        {newPassword && oldPassword && !differentFromOld && (
          <p className="text-[11px] text-destructive -mt-2">新密码不能与当前密码相同</p>
        )}

        {/* 按钮组 */}
        <div className="flex gap-2 pt-2">
          <button
            onClick={onClose}
            disabled={loading}
            className="flex-1 px-3 py-2.5 bg-muted/40 border border-border rounded-lg text-sm font-medium hover:bg-muted/60 disabled:opacity-50 transition-all"
          >
            取消
          </button>
          <button
            onClick={handleSubmit}
            disabled={!canSubmit}
            className="flex-1 flex items-center justify-center gap-1.5 px-3 py-2.5 bg-primary text-primary-foreground rounded-lg text-sm font-medium hover:bg-primary/90 disabled:opacity-50 transition-all"
          >
            {loading ? (
              <>
                <Loader2 className="w-3.5 h-3.5 animate-spin" />
                修改中...
              </>
            ) : (
              "确认修改"
            )}
          </button>
        </div>
      </div>
    </Modal>
  );
}

// 密码输入框(子组件)
function PasswordInput({
  label,
  value,
  onChange,
  show,
  onToggleShow,
  placeholder,
  disabled,
}: {
  label: string;
  value: string;
  onChange: (v: string) => void;
  show: boolean;
  onToggleShow: () => void;
  placeholder?: string;
  disabled?: boolean;
}) {
  return (
    <div>
      <label className="block text-xs font-medium text-muted-foreground mb-1.5">
        {label}
      </label>
      <div className="relative">
        <input
          type={show ? "text" : "password"}
          value={value}
          onChange={(e) => onChange(e.target.value)}
          placeholder={placeholder}
          disabled={disabled}
          className="w-full pl-3 pr-10 py-2.5 bg-muted/40 border border-border rounded-lg text-sm focus:outline-none focus:border-primary focus:ring-2 focus:ring-primary/10 transition-all disabled:opacity-50"
        />
        <button
          type="button"
          onClick={onToggleShow}
          disabled={disabled}
          className="absolute right-2 top-1/2 -translate-y-1/2 p-1.5 rounded-md text-muted-foreground hover:text-foreground hover:bg-muted/60 transition-colors disabled:opacity-50"
        >
          {show ? <EyeOff className="w-3.5 h-3.5" /> : <Eye className="w-3.5 h-3.5" />}
        </button>
      </div>
    </div>
  );
}

// ============ 主页面 ============
export default function ProfilePage() {
  const { data: session } = useSession();
  const user = session?.user as any;
  const [inviteData, setInviteData] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [qrCodeDataUrl, setQrCodeDataUrl] = useState<string>("");

  const [editNameOpen, setEditNameOpen] = useState(false);
  const [editPwdOpen, setEditPwdOpen] = useState(false);

  // 生成二维码
  const generateQRCode = useCallback(async (link: string) => {
    try {
      const dataUrl = await QRCodeLib.toDataURL(link, {
        width: 200,
        margin: 1,
        color: { dark: "#000000", light: "#ffffff" },
      });
      setQrCodeDataUrl(dataUrl);
    } catch {
      // 静默失败
    }
  }, []);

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
  }, [generateQRCode]);

  useEffect(() => {
    if (inviteData?.inviteCode?.link && !inviteData.inviteCode.isExpired) {
      generateQRCode(inviteData.inviteCode.link);
    } else {
      setQrCodeDataUrl("");
    }
  }, [inviteData?.inviteCode?.link, generateQRCode]);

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

  function copyLink(link: string) {
    if (navigator.clipboard && window.isSecureContext) {
      navigator.clipboard.writeText(link);
      toast.success("链接已复制");
    } else {
      const textarea = document.createElement("textarea");
      textarea.value = link;
      textarea.style.position = "fixed";
      textarea.style.opacity = "0";
      document.body.appendChild(textarea);
      textarea.select();
      document.execCommand("copy");
      document.body.removeChild(textarea);
      toast.success("链接已复制");
    }
  }

  function getTimeLeft(expiresAt: string) {
    const remaining = new Date(expiresAt).getTime() - Date.now();
    if (remaining <= 0) return { text: "已过期", expired: true };
    const hours = Math.floor(remaining / 3600000);
    const minutes = Math.floor((remaining % 3600000) / 60000);
    return { text: `${hours}小时${minutes}分后过期`, expired: false };
  }

  if (!user) return null;

  const roleInfo = ROLE_MAP[user.role] || ROLE_MAP.resident;
  const updatedAt = user.nameUpdatedAt;
  const daysLeft = updatedAt
    ? 30 -
      Math.floor(
        (Date.now() - new Date(updatedAt).getTime()) / (24 * 60 * 60 * 1000)
      )
    : null;
  const inviteValid =
    inviteData?.inviteCode && !inviteData.inviteCode.isExpired;
  const joinedDate = user.createdAt
    ? new Date(user.createdAt).toLocaleDateString("zh-CN")
    : "—";

  return (
    <div className="max-w-4xl mx-auto space-y-5 pb-4">
      {/* ============ 个人信息卡片(升级版) ============ */}
      <section className="relative bg-card border border-border rounded-2xl overflow-hidden">
        {/* 顶部装饰渐变 */}
        <div className="absolute inset-x-0 top-0 h-24 bg-gradient-to-br from-primary/15 via-primary/5 to-transparent pointer-events-none" />

        <div className="relative p-5 md:p-6">
          <div className="flex flex-col sm:flex-row sm:items-center gap-5">
            {/* 大头像 */}
            <div className="relative flex-shrink-0">
              <div
                className={`w-20 h-20 md:w-24 md:h-24 rounded-2xl bg-gradient-to-br ${avatarGradient(
                  user.name
                )} flex items-center justify-center text-white text-3xl md:text-4xl font-bold shadow-lg ring-4 ${roleInfo.ring}`}
              >
                {user.name?.charAt(0)?.toUpperCase() || "?"}
              </div>
              <div className="absolute -bottom-1 -right-1 w-6 h-6 rounded-full bg-emerald-500 border-[3px] border-card flex items-center justify-center">
                <CheckCircle2 className="w-3.5 h-3.5 text-white" />
              </div>
            </div>

            {/* 信息 */}
            <div className="flex-1 min-w-0">
              <div className="flex items-center gap-2 flex-wrap">
                <h1 className="text-xl md:text-2xl font-bold tracking-tight">
                  {user.name}
                </h1>
                <span
                  className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] font-medium ${roleInfo.color} ${roleInfo.bg} ring-1 ${roleInfo.ring}`}
                >
                  <Shield className="w-3 h-3" />
                  {roleInfo.label}
                </span>
              </div>

              <div className="flex flex-wrap items-center gap-x-4 gap-y-1.5 mt-2 text-xs text-muted-foreground">
                <span className="flex items-center gap-1.5">
                  <Home className="w-3.5 h-3.5 text-primary" />
                  <span>{user.roomNumber || "管理员账号"}</span>
                </span>
                <span className="flex items-center gap-1.5">
                  <CalendarDays className="w-3.5 h-3.5 text-primary" />
                  <span>{joinedDate} 加入</span>
                </span>
                <span className="flex items-center gap-1.5">
                  <UserPlus className="w-3.5 h-3.5 text-primary" />
                  <span>
                    已邀请{" "}
                    <b className="text-foreground">
                      {inviteData?.invitedUsers?.length ?? 0}
                    </b>{" "}
                    位邻居
                  </span>
                </span>
              </div>
            </div>
          </div>
        </div>

        {/* 快捷操作:修改昵称 / 修改密码 */}
        <div className="relative grid grid-cols-2 gap-px bg-border border-t border-border">
          <button
            onClick={() => setEditNameOpen(true)}
            className="group flex items-center justify-center gap-2 px-4 py-3 bg-card hover:bg-muted/40 transition-colors"
          >
            <Pencil className="w-3.5 h-3.5 text-muted-foreground group-hover:text-primary transition-colors" />
            <span className="text-xs font-medium">修改昵称</span>
            {daysLeft !== null && daysLeft > 0 && (
              <span className="text-[10px] px-1.5 py-0.5 rounded-md bg-amber-500/10 text-amber-500">
                {daysLeft}天
              </span>
            )}
          </button>
          <button
            onClick={() => setEditPwdOpen(true)}
            className="group flex items-center justify-center gap-2 px-4 py-3 bg-card hover:bg-muted/40 transition-colors"
          >
            <Lock className="w-3.5 h-3.5 text-muted-foreground group-hover:text-primary transition-colors" />
            <span className="text-xs font-medium">修改密码</span>
          </button>
        </div>
      </section>

      {/* ============ 邀请卡片 ============ */}
      <section className="bg-card border border-border rounded-2xl overflow-hidden">
        <header className="flex items-center justify-between px-5 py-3.5 border-b border-border">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-lg bg-emerald-500/10 border border-emerald-500/20 flex items-center justify-center">
              <Share2 className="w-4 h-4 text-emerald-500" />
            </div>
            <div>
              <h2 className="font-semibold text-sm">邀请邻居</h2>
              <p className="text-[11px] text-muted-foreground">
                生成专属邀请链接,扫码即可加入
              </p>
            </div>
          </div>
          {inviteValid && (
            <button
              onClick={generateInvite}
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium text-muted-foreground hover:text-foreground hover:bg-muted/60 border border-border transition-all"
            >
              <RefreshCw className="w-3.5 h-3.5" />
              重新生成
            </button>
          )}
        </header>

        <div className="p-5">
          {loading ? (
            <div className="flex items-center justify-center py-8 text-muted-foreground">
              <Loader2 className="w-5 h-5 animate-spin" />
            </div>
          ) : inviteValid ? (
            <div className="grid grid-cols-1 md:grid-cols-[1fr,auto] gap-5 items-center">
              {/* 链接信息 */}
              <div className="space-y-3 min-w-0">
                <div className="flex items-center gap-2 px-3 py-2.5 bg-muted/40 rounded-xl border border-border">
                  <LinkIcon className="w-4 h-4 text-primary flex-shrink-0" />
                  <code className="text-xs text-foreground flex-1 truncate font-mono">
                    {inviteData.inviteCode.link}
                  </code>
                  <button
                    onClick={() => copyLink(inviteData.inviteCode.link)}
                    className="flex items-center gap-1 px-2.5 py-1 rounded-md bg-primary text-primary-foreground text-[11px] font-medium hover:bg-primary/90 transition-all flex-shrink-0"
                  >
                    复制
                  </button>
                </div>

                <div className="grid grid-cols-2 gap-2">
                  <div className="px-3 py-2.5 bg-muted/30 rounded-xl border border-border/60">
                    <p className="text-[10px] text-muted-foreground mb-1 uppercase tracking-wider">
                      邀请码
                    </p>
                    <code className="text-base font-bold text-primary tracking-widest select-all">
                      {inviteData.inviteCode.code}
                    </code>
                  </div>
                  <div className="px-3 py-2.5 bg-muted/30 rounded-xl border border-border/60">
                    <p className="text-[10px] text-muted-foreground mb-1 uppercase tracking-wider flex items-center gap-1">
                      <Clock className="w-2.5 h-2.5" />
                      有效期
                    </p>
                    <p
                      className={`text-sm font-medium ${
                        getTimeLeft(inviteData.inviteCode.expiresAt).expired
                          ? "text-destructive"
                          : "text-foreground"
                      }`}
                    >
                      {getTimeLeft(inviteData.inviteCode.expiresAt).text}
                    </p>
                  </div>
                </div>
              </div>

              {/* 二维码 */}
              <div className="flex flex-col items-center gap-2">
                <div className="bg-white p-2.5 rounded-xl border-2 border-border shadow-sm">
                  {qrCodeDataUrl ? (
                    <img
                      src={qrCodeDataUrl}
                      alt="邀请二维码"
                      className="w-[120px] h-[120px] rounded"
                    />
                  ) : (
                    <div className="w-[120px] h-[120px] rounded bg-muted flex items-center justify-center">
                      <Loader2 className="w-5 h-5 text-muted-foreground animate-spin" />
                    </div>
                  )}
                </div>
                <button
                  onClick={downloadQRCode}
                  disabled={!qrCodeDataUrl}
                  className="flex items-center gap-1 px-2.5 py-1 rounded-md text-[11px] text-muted-foreground hover:text-primary hover:bg-primary/5 transition-all disabled:opacity-40"
                >
                  <Download className="w-3 h-3" />
                  下载二维码
                </button>
              </div>
            </div>
          ) : (
            <div className="text-center py-6">
              <div className="w-14 h-14 mx-auto mb-3 rounded-2xl bg-muted/40 border border-border flex items-center justify-center">
                <Share2 className="w-6 h-6 text-muted-foreground" />
              </div>
              <p className="text-sm text-muted-foreground mb-4">
                {inviteData?.inviteCode?.isExpired
                  ? "邀请链接已过期,重新生成一个吧"
                  : "生成邀请链接,邀请邻居加入社区"}
              </p>
              <button
                onClick={generateInvite}
                className="inline-flex items-center gap-1.5 px-5 py-2.5 bg-primary text-primary-foreground rounded-lg text-sm font-medium hover:bg-primary/90 transition-all shadow-sm"
              >
                <RefreshCw className="w-4 h-4" />
                生成邀请链接
              </button>
            </div>
          )}
        </div>
      </section>

      {/* ============ 已邀请的邻居 ============ */}
      {inviteData?.invitedUsers?.length > 0 && (
        <section className="bg-card border border-border rounded-2xl overflow-hidden">
          <header className="flex items-center justify-between px-5 py-3.5 border-b border-border">
            <div className="flex items-center gap-2.5">
              <div className="w-8 h-8 rounded-lg bg-sky-500/10 border border-sky-500/20 flex items-center justify-center">
                <UsersIcon className="w-4 h-4 text-sky-500" />
              </div>
              <div>
                <h2 className="font-semibold text-sm">已邀请的邻居</h2>
                <p className="text-[11px] text-muted-foreground">
                  共 {inviteData.invitedUsers.length} 位
                </p>
              </div>
            </div>
          </header>

          <div className="p-3">
            <div className="space-y-1">
              {inviteData.invitedUsers.map((u: any, idx: number) => (
                <div
                  key={u.id}
                  className="flex items-center gap-3 px-3 py-2.5 rounded-lg hover:bg-muted/40 transition-colors"
                >
                  <span className="w-7 h-7 rounded-full bg-muted border border-border flex items-center justify-center text-[10px] text-muted-foreground font-medium flex-shrink-0">
                    {idx + 1}
                  </span>
                  <div
                    className={`w-9 h-9 rounded-lg bg-gradient-to-br ${avatarGradient(
                      u.name
                    )} flex items-center justify-center text-white text-sm font-semibold flex-shrink-0`}
                  >
                    {u.name?.charAt(0)?.toUpperCase() || "?"}
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-medium truncate">{u.name}</p>
                    <p className="text-[10px] text-muted-foreground">
                      加入于 {new Date(u.createdAt).toLocaleDateString("zh-CN")}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* ============ 弹窗 ============ */}
      <EditNameDialog
        open={editNameOpen}
        onClose={() => setEditNameOpen(false)}
        currentName={user.name}
        daysLeft={daysLeft}
        onSuccess={() => setTimeout(() => window.location.reload(), 800)}
      />
      <EditPasswordDialog
        open={editPwdOpen}
        onClose={() => setEditPwdOpen(false)}
        onSuccess={() => {}}
      />
    </div>
  );
}