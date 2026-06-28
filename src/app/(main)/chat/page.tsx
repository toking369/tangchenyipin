"use client";

import { useState, useEffect, useRef, useCallback } from "react";
import { useSession } from "next-auth/react";
import { useSocket } from "@/hooks/useSocket";
import { MessageRecord } from "@/lib/types";
import {
  Send,
  Image as ImageIcon,
  Hash,
  Users as UsersIcon,
  AlertCircle,
  Loader2,
  X,
  Smile,
} from "lucide-react";
import toast from "react-hot-toast";

import { GroupInfoDialog } from "@/components/chat/GroupInfoDialog";

const EMOJI_GROUPS: { key: string; label: string; emojis: string[] }[] = [
  {
    key: "smileys",
    label: "表情",
    emojis: [
      "😀","😃","😄","😁","😆","😅","🤣","😂","🙂","😉","😊","😇","🥰","😍","🤩","😘",
      "😋","😛","😜","🤪","😝","🤑","🤗","🤭","🤔","🤐","😐","😑","😶","😏","😒","🙄",
      "😬","😌","😔","😪","😴","😷","🤒","🤕","🤢","🤧","🥵","🥶","😵","🤯","😎","🤓",
      "🥳","😞","😔","😟","😮","😯","😳","🥺","😢","😭","😱","😖","😣","😩","😫","😤",
      "😡","😠","🤬","😈","👿","💀","💩","🤡","👻","🤖","👽","🥱","🤤","🤨","🧐","🤓",
    ],
  },
  {
    key: "gestures",
    label: "手势",
    emojis: [
      "👍","👎","👌","✌","🤞","🤟","🤘","🤙","👈","👉","👆","👇","☝","✋","🤚","🖐",
      "🖖","👋","🤝","👏","🙌","👐","🤲","🙏","✍","💪","🦾","🦿","🦵","🦶","👂","🦻",
      "👃","🧠","🦷","🦴","👀","👁","👅","👄","💋","🫀","🫁","🧬","👣",
    ],
  },
  {
    key: "love",
    label: "心情",
    emojis: [
      "❤️","🧡","💛","💚","💙","💜","🖤","🤍","🤎","💔","❣️","💕","💞","💓","💗","💖",
      "💘","💝","💟","♥️","💌","🫶","💤","💢","💣","💥","💦","💨","💫","💬","🗯","💭",
      "♨️","💤","🫧",
    ],
  },
  {
    key: "celebration",
    label: "庆祝",
    emojis: [
      "🎉","🎊","🎈","🎁","🎂","🍰","🧁","🎀","🎄","🎃","🎆","🎇","🧨","🎐","🎑","🥂",
      "🍾","🍻","🍺","🍷","🥃","🍸","🍹","🍺","🥤","☕","🍵","🥢","🍴","🍽","🥡","🥢",
    ],
  },
  {
    key: "objects",
    label: "物品",
    emojis: [
      "✨","⭐","🌟","💫","⚡","🔥","🌈","☀️","🌙","☁️","⛅","🌤","⛅","🌧","⛈","🌨",
      "☃️","❄️","🌬","💨","💧","💦","伞","🌹","🌸","🌺","🌻","🌼","🌷","🍀","🌿","🌱",
      "🌳","🌴","🌵","🌾","🐚","💎","🔮","🧿","🪬","💈","🔭","🔬","🧲","🧪","🧫","🧬",
      "💻","🖥","🖨","🖱","⌨","📱","📞","📟","📠","🔋","🔌","💡","🔦","🕯","🪔","🧯",
    ],
  },
  {
    key: "food",
    label: "食物",
    emojis: [
      "🍕","🍔","🍟","🌭","🥪","🌮","🌯","🥙","🧆","🥚","🍳","🥘","🍲","🥣","🥗","🍿",
      "🧈","🧂","🥫","🍱","🍘","🍙","🍚","🍛","🍜","🍝","🍠","🍢","🍣","🍤","🍥","🥮",
      "🍡","🥟","🥠","🥡","🍦","🍧","🍨","🍩","🍪","🎂","🍰","🧁","🥧","🍫","🍬","🍭",
      "🍮","🍯","🍎","🍏","🍐","🍊","🍋","🍌","🍉","🍇","🍓","🍈","🍒","🍑","🥭","🍍",
      "🥥","🥝","🍅","🥑","🥦","🥬","🥒","🌶","🌽","🥕","🧄","🧅","🥔","🍠","🥐","🥯",
    ],
  },
  {
    key: "activities",
    label: "活动",
    emojis: [
      "⚽","🏀","🏈","⚾","🥎","🎾","🏐","🏉","🥏","🎱","🪀","🏓","🏸","🏒","🏑","🥍",
      "🏏","🪃","🥅","⛳","🪁","🏹","🎣","🤿","🥊","🥋","🎽","🛹","🛼","🛷","⛸","🥌",
      "🎿","⛷","🏂","🪖","🎯","🎮","🕹","🎲","🧩","♟","🎯","🎳","🎰","🃏","🀄","🎴",
      "🎨","🎭","🎬","🎤","🎧","🎼","🎵","🎹","🥁","🎷","🎺","🎸","🪕","🎻","🎲","🪄",
    ],
  },
  {
    key: "travel",
    label: "旅行",
    emojis: [
      "🚀","🛸","🛰","🛶","⛵","🚤","🛥","🛳","⛴","🚢","🚗","🚕","🚙","🚌","🚎","🏎",
      "🚓","🚑","🚒","🚐","🚚","🚛","🚜","🛵","🏍","🛺","🚲","🛴","🛹","🚏","🛣","🛤",
      "⛽","🚂","🚆","🚊","🚉","✈️","🛫","🛬","🚁","🛩","🚟","🚠","🚡","🛰","🚀","🛸",
      "🏠","🏡","🏢","🏣","🏤","🏥","🏦","🏨","🏩","🏪","🏫","🏬","🏭","🏯","🏰","💒",
    ],
  },
];

export default function ChatPage() {
  const { data: session } = useSession();
  const user = session?.user as any;
  const userId = user?.id;
  const { connected, messages, onlineUsers, joinGroup, sendMessage, clearMessages } = useSocket(
    userId,
    user?.name || user?.account,
    user?.roomNumber
  );
  const [input, setInput] = useState("");
  const [groups, setGroups] = useState<any[]>([]);
  const [activeGroupId, setActiveGroupId] = useState<string>("");
  const [activeGroup, setActiveGroup] = useState<any>(null);
  const [historyMessages, setHistoryMessages] = useState<MessageRecord[]>([]);
  const [uploading, setUploading] = useState(false);
  const [previewImage, setPreviewImage] = useState<string | null>(null);
  const [showGroupInfo, setShowGroupInfo] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const textareaRef = useRef<HTMLTextAreaElement>(null);
  const [showEmoji, setShowEmoji] = useState(false);
  const [emojiTab, setEmojiTab] = useState("smileys");

  // 加载群组列表
  const fetchGroups = useCallback(async () => {
    try {
      const res = await fetch("/api/groups");
      const data = await res.json();
      if (data.groups) {
        setGroups(data.groups);
        if (data.groups.length > 0 && !activeGroupId) {
          setActiveGroupId(data.groups[0].id);
          setActiveGroup(data.groups[0]);
        } else {
          // 更新当前活跃群组的成员数
          setActiveGroup((prev) => {
            const updated = data.groups.find((g: any) => g.id === prev?.id);
            return updated || prev;
          });
        }
      }
    } catch {
      // 静默失败
    }
  }, [activeGroupId]);

  useEffect(() => {
    fetchGroups();
  }, [fetchGroups]);

  // 定时刷新群组列表（更新成员数等）
  useEffect(() => {
    const interval = setInterval(fetchGroups, 10000);
    return () => clearInterval(interval);
  }, [fetchGroups]);

  // 切换群组时加载历史消息
  const fetchMessages = useCallback(() => {
    if (!activeGroupId) return;
    fetch(`/api/messages?groupId=${activeGroupId}`)
      .then((r) => r.json())
      .then((data) => {
        if (data.messages) setHistoryMessages(data.messages);
      })
      .catch(() => {});
  }, [activeGroupId]);

  // 记录已自动加入的群组，避免重复调用 join API
  const autoJoinedRef = useRef<Set<string>>(new Set());

  // 切换群组时：加入 Socket 房间 + 注册为数据库成员 + 加载历史消息
  useEffect(() => {
    if (!activeGroupId || !user) return;
    const group = groups.find((g) => g.id === activeGroupId);
    setActiveGroup(group);

    joinGroup(activeGroupId);
    clearMessages();
    fetchMessages();

    // 确保当前用户在群组成员表中（数据库层面），管理员也会被计入
    if (!autoJoinedRef.current.has(activeGroupId)) {
      autoJoinedRef.current.add(activeGroupId);
      fetch(`/api/groups/${activeGroupId}/join`, { method: "POST" })
        .then((res) => { if (res.ok) fetchGroups(); })
        .catch(() => {});
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [activeGroupId, user]);

  // Socket.IO 不可用时，轮询拉取消息（3秒一次）
  useEffect(() => {
    if (!activeGroupId || connected) return;
    const interval = setInterval(fetchMessages, 3000);
    return () => clearInterval(interval);
  }, [activeGroupId, connected, fetchMessages]);

  // 自动滚动到底部
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, historyMessages]);

  // 图片加载完成后高度撑开，需要补滚一次（否则发送图片时滚动发生在图片加载前，导致显示不全）
  const onImageLoad = useCallback(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, []);

  // 发送消息（REST API + Socket.IO 双通道）
  const handleSend = useCallback(async () => {
    if (!input.trim() || !activeGroupId || !user) return;
    const content = input.trim();
    setInput("");

    // 1. 通过 REST API 保存到数据库
    try {
      const res = await fetch("/api/messages", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ groupId: activeGroupId, content }),
      });
      if (res.ok) {
        const data = await res.json();
        // 将新消息追加到历史消息中
        setHistoryMessages((prev) => [...prev, data.message]);
      }
    } catch {
      toast.error("发送失败");
    }

    // 2. 同时通过 Socket.IO 实时广播（如果已连接）
    if (connected) {
      sendMessage({
        groupId: activeGroupId,
        content,
        userId: user.id,
        userName: user.name || user.account,
        roomNumber: user.roomNumber,
      });
    }
  }, [input, activeGroupId, user, sendMessage, connected]);

  // 选择并上传图片
  const handleImageSelect = useCallback(async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file || !activeGroupId || !user) return;

    setUploading(true);
    try {
      const formData = new FormData();
      formData.append("file", file);

      const uploadRes = await fetch("/api/upload/chat", {
        method: "POST",
        body: formData,
      });

      if (!uploadRes.ok) {
        const err = await uploadRes.json();
        toast.error(err.message || "上传失败");
        return;
      }

      const { url } = await uploadRes.json();

      // 保存图片消息到数据库
      const msgRes = await fetch("/api/messages", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ groupId: activeGroupId, content: url, type: "image" }),
      });

      if (msgRes.ok) {
        const data = await msgRes.json();
        setHistoryMessages((prev) => [...prev, data.message]);
      }

      // Socket.IO 实时广播
      if (connected) {
        sendMessage({
          groupId: activeGroupId,
          content: url,
          type: "image",
          userId: user.id,
          userName: user.name || user.account,
          roomNumber: user.roomNumber,
        });
      }
    } catch {
      toast.error("图片上传失败");
    } finally {
      setUploading(false);
      // 重置 input，允许重复选择同一张图
      if (fileInputRef.current) fileInputRef.current.value = "";
    }
  }, [activeGroupId, user, connected, sendMessage]);

  // 在光标位置插入 emoji
  const insertEmoji = useCallback((emoji: string) => {
    const ta = textareaRef.current;
    if (!ta) {
      setInput((prev) => prev + emoji);
      return;
    }
    const start = ta.selectionStart;
    const end = ta.selectionEnd;
    const next = input.slice(0, start) + emoji + input.slice(end);
    setInput(next);
    requestAnimationFrame(() => {
      ta.focus();
      ta.selectionStart = ta.selectionEnd = start + emoji.length;
    });
  }, [input]);

  // 回车发送
  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  };

  const displayMessages = [...historyMessages, ...messages];

  if (!session) return null;

  return (
    <div className="h-[calc(100vh-5rem)] lg:h-[calc(100vh-3rem)]">
      <div className="flex h-full bg-card border border-border rounded-2xl overflow-hidden">
        {/* 群组列表 */}
        <div className="w-64 border-r border-border flex-shrink-0 hidden md:flex flex-col">
          <div className="p-4 border-b border-border">
            <h2 className="font-semibold text-sm flex items-center gap-2">
              <Hash className="w-4 h-4 text-primary" />
              群组列表
            </h2>
          </div>
          <div className="flex-1 overflow-y-auto p-2 space-y-1">
            {groups.map((g) => (
              <button
                key={g.id}
                onClick={() => setActiveGroupId(g.id)}
                className={`w-full text-left px-3 py-2.5 rounded-lg transition-all ${
                  activeGroupId === g.id
                    ? "bg-primary/10 text-primary border border-primary/20"
                    : "hover:bg-muted/50 text-muted-foreground hover:text-foreground"
                }`}
              >
                <div className="flex items-center gap-2">
                  <Hash className="w-4 h-4 flex-shrink-0" />
                  <span className="text-sm font-medium truncate">{g.name}</span>
                </div>
                <div className="flex items-center gap-2 mt-1 text-[10px] text-muted-foreground/60">
                  <UsersIcon className="w-3 h-3" />
                  <span>{g.memberCount ?? 0}人</span>
                </div>
              </button>
            ))}
          </div>
        </div>

        {/* 聊天区域 */}
        <div className="flex-1 flex flex-col min-w-0">
          {/* 聊天头部 */}
          <div className="px-4 py-3 border-b border-border flex items-center gap-3 flex-shrink-0">
            <div className="w-8 h-8 rounded-lg bg-primary/10 border border-primary/20 flex items-center justify-center">
              <Hash className="w-4 h-4 text-primary" />
            </div>
            <button
              onClick={() => setShowGroupInfo(true)}
              className="text-left hover:opacity-80 transition-opacity"
            >
              <h3 className="font-semibold text-sm">{activeGroup?.name || "选择群组"}</h3>
              <p className="text-[10px] text-muted-foreground">
                {connected ? "已连接" : "连接中..."} · {activeGroup?.memberCount ?? 0} 人
              </p>
            </button>
          </div>

          {/* 消息列表 */}
          <div className="flex-1 overflow-y-auto p-4 space-y-3">
            {displayMessages.length === 0 && (
              <div className="flex flex-col items-center justify-center h-full text-muted-foreground gap-2">
                <AlertCircle className="w-10 h-10 opacity-30" />
                <p className="text-sm">暂无消息，开始聊天吧</p>
              </div>
            )}
            {displayMessages.map((msg) => {
              const isMine = msg.userId === userId;
              return (
                <div
                  key={msg.id}
                  className={`flex ${isMine ? "justify-end" : "justify-start"}`}
                >
                  <div className={`max-w-[75%] ${isMine ? "order-1" : ""}`}>
                    {!isMine && (
                      <p className="text-[10px] text-muted-foreground ml-1 mb-0.5">
                        {msg.sender?.name || "未知"}
                      </p>
                    )}
                    <div
                      className={`rounded-2xl text-sm overflow-hidden ${
                        msg.type === "image"
                          ? "bg-transparent border-0 max-w-[260px]"
                          : `px-3.5 py-2.5 ${
                              isMine
                                ? "chat-bubble-mine rounded-br-md"
                                : "chat-bubble-other rounded-bl-md"
                            }`
                      }`}
                    >
                      {msg.type === "image" ? (
                        <button
                          onClick={() => setPreviewImage(msg.content)}
                          className="block w-full"
                        >
                          <img
                            src={msg.content}
                            alt="聊天图片"
                            className="w-full rounded-xl object-cover max-h-64 cursor-pointer hover:opacity-90 transition-opacity"
                            onLoad={onImageLoad}
                          />
                        </button>
                      ) : (
                        msg.content
                      )}
                    </div>
                    <p className={`text-[9px] text-muted-foreground/50 mt-0.5 ${isMine ? "text-right mr-1" : "ml-1"}`}>
                      {new Date(msg.createdAt).toLocaleTimeString("zh-CN", {
                        hour: "2-digit",
                        minute: "2-digit",
                      })}
                    </p>
                  </div>
                </div>
              );
            })}
            <div ref={messagesEndRef} />
          </div>

          {/* 输入区域 */}
          <div className="p-3 border-t border-border flex-shrink-0">
            <div className="flex items-end gap-2">
              <input
                ref={fileInputRef}
                type="file"
                accept="image/jpeg,image/png,image/webp,image/gif"
                className="hidden"
                onChange={handleImageSelect}
              />
              <button
                onClick={() => fileInputRef.current?.click()}
                disabled={uploading}
                className="p-2 rounded-lg hover:bg-muted text-muted-foreground hover:text-foreground transition-colors disabled:opacity-50"
                title="发送图片"
              >
                {uploading ? (
                  <Loader2 className="w-5 h-5 animate-spin" />
                ) : (
                  <ImageIcon className="w-5 h-5" />
                )}
              </button>
              <div className="relative">
                <button
                  onClick={() => setShowEmoji((s) => !s)}
                  className={`p-2 rounded-lg transition-colors ${
                    showEmoji
                      ? "bg-muted text-primary"
                      : "hover:bg-muted text-muted-foreground hover:text-foreground"
                  }`}
                  title="表情"
                >
                  <Smile className="w-5 h-5" />
                </button>
                {showEmoji && (
                  <>
                    <div
                      className="fixed inset-0 z-40"
                      onClick={() => setShowEmoji(false)}
                    />
                    <div className="absolute bottom-full left-0 mb-2 z-50 bg-card border border-border rounded-2xl shadow-2xl w-80 max-h-72 flex flex-col overflow-hidden">
                      <div className="flex border-b border-border overflow-x-auto flex-shrink-0">
                        {EMOJI_GROUPS.map((g) => (
                          <button
                            key={g.key}
                            onClick={() => setEmojiTab(g.key)}
                            className={`px-3 py-2 text-xs whitespace-nowrap transition-colors ${
                              emojiTab === g.key
                                ? "text-primary border-b-2 border-primary font-medium"
                                : "text-muted-foreground hover:text-foreground"
                            }`}
                          >
                            {g.label}
                          </button>
                        ))}
                      </div>
                      <div className="flex-1 overflow-y-auto p-2">
                        <div className="grid grid-cols-8 gap-1">
                          {EMOJI_GROUPS.find((g) => g.key === emojiTab)?.emojis.map((e) => (
                            <button
                              key={e}
                              onClick={() => insertEmoji(e)}
                              className="text-xl hover:bg-muted rounded-lg p-1 transition-colors text-center leading-none"
                            >
                              {e}
                            </button>
                          ))}
                        </div>
                      </div>
                    </div>
                  </>
                )}
              </div>
              <textarea
                ref={textareaRef}
                value={input}
                onChange={(e) => {
                  setInput(e.target.value);
                }}
                onKeyDown={handleKeyDown}
                placeholder="输入消息..."
                rows={1}
                className="flex-1 resize-none bg-muted/50 border border-border rounded-xl px-4 py-2.5 text-sm text-foreground placeholder:text-muted-foreground/50 focus:outline-none focus:border-primary transition-colors"
              />
              <button
                onClick={handleSend}
                disabled={!input.trim()}
                className="p-2.5 rounded-xl bg-primary text-primary-foreground hover:bg-primary/90 disabled:opacity-30 transition-all"
              >
                <Send className="w-5 h-5" />
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* 图片预览弹窗 */}
      {previewImage && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-sm p-4"
          onClick={() => setPreviewImage(null)}
        >
          <button
            className="absolute top-4 right-4 p-2 rounded-full bg-white/10 hover:bg-white/20 text-white transition-colors"
            onClick={() => setPreviewImage(null)}
          >
            <X className="w-5 h-5" />
          </button>
          <img
            src={previewImage}
            alt="预览图片"
            className="max-w-full max-h-[90vh] object-contain rounded-xl"
            onClick={(e) => e.stopPropagation()}
          />
        </div>
      )}

      {/* 群组信息弹窗 */}
      <GroupInfoDialog
        open={showGroupInfo}
        onClose={() => setShowGroupInfo(false)}
        groupId={activeGroupId}
        groupName={activeGroup?.name || ""}
        isAdmin={user?.role === "admin"}
        onlineUsers={onlineUsers}
      />
    </div>
  );
}
