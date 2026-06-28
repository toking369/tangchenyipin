"use client";

import { useState, useEffect, useRef, Suspense } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { Building2, ChevronDown, Check, ArrowLeft, Loader2, Eye, EyeOff } from "lucide-react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import toast from "react-hot-toast";
import { ROOM_CONFIG, formatRoomNumber } from "@/lib/utils";

const registerSchema = z.object({
  nickname: z.string().min(2, "昵称至少2个字").max(12, "昵称最多12个字"),
  account: z
    .string()
    .min(4, "账号4-8位")
    .max(8, "账号4-8位")
    .regex(/^[a-zA-Z]/, "账号首位必须是字母")
    .regex(/^[a-zA-Z][a-zA-Z0-9]+$/, "账号需为字母+数字组合"),
  password: z.string().min(6, "密码至少6位"),
  roomArea: z.enum(["B", "C"], { required_error: "请选择区域" }),
  roomBuilding: z.number({ required_error: "请选择楼栋" }).min(1),
  roomUnit: z
    .string()
    .length(4, "请输入4位房号")
    .regex(/^\d{4}$/, "请输入4位数字")
    .refine((val) => {
      const roomNum = parseInt(val.slice(2));
      return roomNum >= 1 && roomNum <= 4;
    }, "每层最多4个房间，后两位需为01-04"),
});

type RegisterForm = z.infer<typeof registerSchema>;

function RegisterContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const code = searchParams.get("code");

  const [step, setStep] = useState<"verifying" | "form" | "success">("verifying");
  const [loading, setLoading] = useState(false);
  const [previewRoom, setPreviewRoom] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const verifiedRef = useRef(false);

  const {
    register,
    handleSubmit,
    watch,
    setValue,
    formState: { errors },
  } = useForm<RegisterForm>({
    resolver: zodResolver(registerSchema),
    defaultValues: {
      roomArea: undefined as any,
      roomBuilding: undefined as any,
      roomUnit: "",
    },
  });

  const roomArea = watch("roomArea");
  const roomBuilding = watch("roomBuilding");
  const roomUnit = watch("roomUnit");

  // 动态更新楼栋选项
  const buildingOptions = roomArea
    ? ROOM_CONFIG.buildings[roomArea as "B" | "C"].map(b => Number(b))
    : [];

  // 实时预览房号
  useEffect(() => {
    if (roomArea && roomBuilding && roomUnit && roomUnit.length === 4) {
      setPreviewRoom(formatRoomNumber(roomArea, roomBuilding, roomUnit));
    } else {
      setPreviewRoom("");
    }
  }, [roomArea, roomBuilding, roomUnit]);

  // 验证邀请码
  useEffect(() => {
    if (verifiedRef.current) return;
    verifiedRef.current = true;

    if (!code) {
      toast.error("缺少邀请码参数");
      router.push("/login");
      return;
    }

    async function verify() {
      try {
        const res = await fetch(`/api/invite/verify?code=${code}`);
        const data = await res.json();

        if (!data.valid) {
          toast.error(data.message || "邀请码无效或已过期");
          router.push("/login");
          return;
        }
        setStep("form");
      } catch {
        toast.error("邀请码校验失败");
        router.push("/login");
      }
    }

    verify();
  }, [code, router]);

  async function onSubmit(data: RegisterForm) {
    setLoading(true);
    try {
      const res = await fetch("/api/auth/register", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: data.nickname,
          account: data.account,
          password: data.password,
          roomArea: data.roomArea,
          roomBuilding: data.roomBuilding,
          roomUnit: data.roomUnit,
          roomNumber: formatRoomNumber(data.roomArea, data.roomBuilding, data.roomUnit),
          inviteCode: code,
        }),
      });

      const result = await res.json();

      if (!res.ok) {
        toast.error(result.message || "注册失败");
        setLoading(false);
        return;
      }

      setStep("success");
      setTimeout(() => {
        router.push("/login");
      }, 2500);
    } catch {
      toast.error("注册失败");
    }
    setLoading(false);
  }

  // 验证中
  if (step === "verifying") {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <div className="text-center">
          <div className="w-16 h-16 mx-auto mb-4 rounded-full bg-card border-2 border-primary flex items-center justify-center">
            <Loader2 className="w-8 h-8 text-primary animate-spin" />
          </div>
          <p className="text-muted-foreground">正在验证邀请码...</p>
        </div>
      </div>
    );
  }

  // 注册成功
  if (step === "success") {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <div className="text-center">
          <div className="w-20 h-20 mx-auto mb-4 rounded-full bg-emerald-500/10 border-2 border-emerald-500 flex items-center justify-center">
            <Check className="w-10 h-10 text-emerald-500" />
          </div>
          <h2 className="text-xl font-bold gold-text mb-2">注册成功</h2>
          <p className="text-muted-foreground text-sm">即将跳转到登录页...</p>
        </div>
      </div>
    );
  }

  // 注册表单
  return (
    <div className="min-h-screen bg-background flex items-center justify-center p-4">
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        <div className="absolute top-1/4 left-1/2 -translate-x-1/2 w-[600px] h-[600px] bg-primary/5 rounded-full blur-3xl" />
      </div>

      <div className="w-full max-w-md relative z-10">
        <button
          onClick={() => router.push("/login")}
          className="mb-6 flex items-center gap-1 text-muted-foreground hover:text-foreground transition-colors text-sm"
        >
          <ArrowLeft className="w-4 h-4" />
          返回登录
        </button>

        <div className="text-center mb-6">
          <Building2 className="w-12 h-12 text-primary mx-auto mb-2" />
          <h1 className="text-xl font-bold gold-text">注册加入</h1>
          <p className="text-muted-foreground text-sm mt-1">汤臣一品社区平台</p>
        </div>

        <div className="bg-card border border-border rounded-2xl p-6 shadow-2xl">
          <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
            {/* 昵称 */}
            <div>
              <label className="text-sm text-muted-foreground">
                昵称 <span className="text-destructive">*</span>
              </label>
              <input
                {...register("nickname")}
                placeholder="请输入昵称（2-12字）"
                className="w-full mt-1 px-4 py-3 bg-muted/50 border border-border rounded-lg text-foreground placeholder:text-muted-foreground/50 focus:outline-none focus:border-primary transition-colors"
              />
              {errors.nickname && <p className="text-destructive text-xs mt-1">{errors.nickname.message}</p>}
            </div>

            {/* 账号 */}
            <div>
              <label className="text-sm text-muted-foreground">
                账号 <span className="text-destructive">*</span>
              </label>
              <input
                {...register("account")}
                placeholder="4-8位，字母+数字，首位字母"
                maxLength={8}
                className="w-full mt-1 px-4 py-3 bg-muted/50 border border-border rounded-lg text-foreground placeholder:text-muted-foreground/50 focus:outline-none focus:border-primary transition-colors"
              />
              {errors.account && <p className="text-destructive text-xs mt-1">{errors.account.message}</p>}
            </div>

            {/* 密码 */}
            <div>
              <label className="text-sm text-muted-foreground">
                密码 <span className="text-destructive">*</span>
              </label>
              <div className="relative mt-1">
                <input
                  {...register("password")}
                  type={showPassword ? "text" : "password"}
                  placeholder="至少6位密码"
                  className="w-full px-4 pr-12 py-3 bg-muted/50 border border-border rounded-lg text-foreground placeholder:text-muted-foreground/50 focus:outline-none focus:border-primary transition-colors"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground transition-colors"
                  tabIndex={-1}
                >
                  {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
              {errors.password && <p className="text-destructive text-xs mt-1">{errors.password.message}</p>}
            </div>

            {/* 房号选择 */}
            <div className="bg-muted/30 rounded-lg p-4 border border-border">
              <p className="text-sm text-muted-foreground mb-3">
                选择您的房号 <span className="text-destructive">*</span>
              </p>

              {/* 区域选择 */}
              <div className="mb-3">
                <label className="text-xs text-muted-foreground">区域</label>
                <div className="relative mt-1">
                  <select
                    value={roomArea || ""}
                    onChange={(e) => {
                      setValue("roomArea", e.target.value as "B" | "C");
                      setValue("roomBuilding", undefined as any);
                      setValue("roomUnit", "");
                    }}
                    className="w-full px-4 py-3 bg-muted/50 border border-border rounded-lg text-foreground appearance-none cursor-pointer focus:outline-none focus:border-primary transition-colors"
                  >
                    <option value="">请选择区域</option>
                    {ROOM_CONFIG.areas.map((a) => (
                      <option key={a} value={a}>{a}区</option>
                    ))}
                  </select>
                  <ChevronDown className="absolute right-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground pointer-events-none" />
                </div>
                {errors.roomArea && <p className="text-destructive text-xs mt-1">{errors.roomArea.message}</p>}
              </div>

              {/* 楼栋选择 */}
              {roomArea && (
                <div className="mb-3 animate-in fade-in slide-in-from-top-2 duration-300">
                  <label className="text-xs text-muted-foreground">楼栋</label>
                  <div className="relative mt-1">
                    <select
                      value={roomBuilding || ""}
                      onChange={(e) => {
                        setValue("roomBuilding", parseInt(e.target.value));
                        setValue("roomUnit", "");
                      }}
                      className="w-full px-4 py-3 bg-muted/50 border border-border rounded-lg text-foreground appearance-none cursor-pointer focus:outline-none focus:border-primary transition-colors"
                    >
                      <option value="">请选择楼栋</option>
                      {buildingOptions.map((b) => (
                        <option key={b} value={b}>{b}号楼</option>
                      ))}
                    </select>
                    <ChevronDown className="absolute right-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground pointer-events-none" />
                  </div>
                  {errors.roomBuilding && <p className="text-destructive text-xs mt-1">{errors.roomBuilding.message}</p>}
                </div>
              )}

              {/* 房号输入 */}
              {roomBuilding && (
                <div className="animate-in fade-in slide-in-from-top-2 duration-300">
                  <label className="text-xs text-muted-foreground">
                    房号（4位，如0803：08层-03室，每层共4室）
                  </label>
                  <input
                    {...register("roomUnit")}
                    type="text"
                    placeholder="如：0803"
                    maxLength={4}
                    onChange={(e) => {
                      const val = e.target.value.replace(/\D/g, "").slice(0, 4);
                      setValue("roomUnit", val);
                    }}
                    className="w-full mt-1 px-4 py-3 bg-muted/50 border border-border rounded-lg text-foreground placeholder:text-muted-foreground/50 focus:outline-none focus:border-primary transition-colors font-mono text-lg tracking-wider"
                  />
                  {errors.roomUnit && <p className="text-destructive text-xs mt-1">{errors.roomUnit.message}</p>}
                </div>
              )}

              {/* 完整房号预览 */}
              {previewRoom && (
                <div className="mt-3 pt-3 border-t border-border animate-in fade-in">
                  <p className="text-xs text-muted-foreground">完整房号</p>
                  <p className="text-lg font-mono font-bold gold-text tracking-wider">
                    {previewRoom}
                  </p>
                </div>
              )}
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full py-3 bg-primary text-primary-foreground rounded-lg font-medium hover:bg-primary/90 disabled:opacity-50 transition-all flex items-center justify-center gap-2"
            >
              {loading ? (
                <Loader2 className="w-5 h-5 animate-spin" />
              ) : (
                "完成注册"
              )}
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}

export default function RegisterPage() {
  return (
    <Suspense fallback={
      <div className="min-h-screen bg-background flex items-center justify-center">
        <Loader2 className="w-8 h-8 text-primary animate-spin" />
      </div>
    }>
      <RegisterContent />
    </Suspense>
  );
}
