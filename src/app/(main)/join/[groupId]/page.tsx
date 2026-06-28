"use client";

import { useEffect, useState } from "react";
import { useSession } from "next-auth/react";
import { useRouter, useParams } from "next/navigation";
import { Loader2, CheckCircle, XCircle, Hash } from "lucide-react";

export default function JoinGroupPage() {
  const { data: session } = useSession();
  const router = useRouter();
  const params = useParams();
  const groupId = params?.groupId as string;
  const [status, setStatus] = useState<"loading" | "success" | "error">("loading");
  const [message, setMessage] = useState("正在加入群组...");

  useEffect(() => {
    if (!session) {
      router.push(`/api/auth/signin?callbackUrl=/join/${groupId}`);
      return;
    }
    if (!groupId) return;

    fetch(`/api/groups/${groupId}/join`, { method: "POST" })
      .then(async (res) => {
        const data = await res.json();
        if (res.ok) {
          setStatus("success");
          setMessage("已成功加入群组！");
          setTimeout(() => router.push(`/chat`), 1500);
        } else {
          // 已加入或出错
          if (data.message === "您已在群组中") {
            setStatus("success");
            setMessage("您已在群组中，正在跳转...");
            setTimeout(() => router.push(`/chat`), 1000);
          } else {
            setStatus("error");
            setMessage(data.message || "加入失败");
          }
        }
      })
      .catch(() => {
        setStatus("error");
        setMessage("网络错误，请重试");
      });
  }, [session, groupId, router]);

  return (
    <div className="min-h-[80vh] flex items-center justify-center">
      <div className="text-center p-8">
        <div className="w-16 h-16 rounded-2xl bg-primary/10 border border-primary/20 flex items-center justify-center mx-auto mb-4">
          {status === "loading" ? (
            <Loader2 className="w-8 h-8 text-primary animate-spin" />
          ) : status === "success" ? (
            <CheckCircle className="w-8 h-8 text-green-500" />
          ) : (
            <XCircle className="w-8 h-8 text-red-500" />
          )}
        </div>
        <h2 className="text-lg font-semibold mb-2">
          {status === "loading" ? "加入群聊" : status === "success" ? "加入成功" : "加入失败"}
        </h2>
        <p className="text-sm text-muted-foreground mb-4">{message}</p>
        <button
          onClick={() => router.push("/chat")}
          className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-primary text-primary-foreground text-sm font-medium hover:bg-primary/90 transition-colors"
        >
          <Hash className="w-4 h-4" />
          前往群聊
        </button>
      </div>
    </div>
  );
}
