"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import Image from "next/image";
import {
  Plus,
  Clock,
  User,
  Loader2,
  ShoppingBag,
  ShoppingCart,
  RefreshCw,
} from "lucide-react";
import { MARKET_TYPES, MARKET_CATEGORIES } from "@/lib/utils";
import { MarketItemRecord } from "@/lib/types";

export default function MarketPage() {
  const router = useRouter();
  const [items, setItems] = useState<MarketItemRecord[]>([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState({ type: "", category: "" });

  useEffect(() => {
    const params = new URLSearchParams();
    if (filter.type) params.set("type", filter.type);
    if (filter.category) params.set("category", filter.category);

    fetch(`/api/market?${params}`)
      .then((r) => r.json())
      .then((data) => {
        setItems(data.items || []);
        setLoading(false);
      })
      .catch(() => setLoading(false));
  }, [filter]);

  function getTypeInfo(type: string) {
    const t = MARKET_TYPES.find((t) => t.value === type);
    const icons: Record<string, React.ReactNode> = {
      sell: <ShoppingBag className="w-3.5 h-3.5" />,
      buy: <ShoppingCart className="w-3.5 h-3.5" />,
      exchange: <RefreshCw className="w-3.5 h-3.5" />,
    };
    return { label: t?.label || type, icon: icons[type] || null };
  }

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold gold-text">二手交易</h1>
          <p className="text-sm text-muted-foreground mt-1">邻里买卖·求购·置换</p>
        </div>
        <button
          onClick={() => router.push("/market/create")}
          className="flex items-center gap-2 px-4 py-2.5 bg-primary text-primary-foreground rounded-xl text-sm font-medium hover:bg-primary/90 transition-all"
        >
          <Plus className="w-4 h-4" /> 发布信息
        </button>
      </div>

      {/* 筛选栏 */}
      <div className="flex flex-wrap gap-2">
        <button
          onClick={() => setFilter({ type: "", category: "" })}
          className={`px-3 py-1.5 rounded-lg text-xs ${!filter.type && !filter.category ? "bg-primary/10 text-primary" : "bg-muted text-muted-foreground"}`}
        >全部</button>
        {MARKET_TYPES.map((t) => (
          <button
            key={t.value}
            onClick={() => setFilter({ ...filter, type: filter.type === t.value ? "" : t.value })}
            className={`px-3 py-1.5 rounded-lg text-xs ${filter.type === t.value ? "bg-primary/10 text-primary" : "bg-muted text-muted-foreground"}`}
          >
            {t.label}
          </button>
        ))}
        <div className="w-px h-6 bg-border mx-1" />
        {MARKET_CATEGORIES.map((c) => (
          <button
            key={c.value}
            onClick={() => setFilter({ ...filter, category: filter.category === c.value ? "" : c.value })}
            className={`px-3 py-1.5 rounded-lg text-xs ${filter.category === c.value ? "bg-primary/10 text-primary" : "bg-muted text-muted-foreground"}`}
          >
            {c.label}
          </button>
        ))}
      </div>

      {/* 列表 */}
      {loading ? (
        <div className="flex justify-center py-16"><Loader2 className="w-6 h-6 text-primary animate-spin" /></div>
      ) : items.length === 0 ? (
        <div className="text-center py-16 text-muted-foreground">
          <ShoppingBag className="w-12 h-12 mx-auto opacity-20 mb-3" />
          <p className="text-sm">暂无相关信息</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {items.map((item) => {
            const imageList: string[] = typeof item.images === "string"
              ? (() => { try { return JSON.parse(item.images); } catch { return []; } })()
              : (item.images || []);
            const coverImage = imageList[0];

            return (
            <div
              key={item.id}
              onClick={() => router.push(`/market/${item.id}`)}
              className={`bg-card border border-border rounded-xl overflow-hidden card-hover cursor-pointer ${item.status === "sold" ? "opacity-75" : ""}`}
            >
              {/* 封面图 */}
              {coverImage ? (
                <div className="relative w-full h-40 bg-muted">
                  <Image
                    src={coverImage}
                    alt={item.title}
                    fill
                    className={`object-cover ${item.status === "sold" ? "grayscale" : ""}`}
                    sizes="(max-width: 768px) 100vw, 33vw"
                    unoptimized
                  />
                  {item.status === "sold" && (
                    <div className="absolute inset-0 bg-black/30 flex items-center justify-center">
                      <span className="text-white text-sm font-bold tracking-wider border-2 border-white/60 rounded-lg px-3 py-1 bg-black/20 backdrop-blur-sm">
                        已售出
                      </span>
                    </div>
                  )}
                  {imageList.length > 1 && (
                    <span className="absolute bottom-2 right-2 bg-black/50 text-white text-[10px] px-1.5 py-0.5 rounded">
                      {imageList.length}张
                    </span>
                  )}
                </div>
              ) : item.status === "sold" ? (
                <div className="relative w-full h-40 bg-muted flex items-center justify-center">
                  <div className="absolute inset-0 bg-black/10 flex items-center justify-center">
                    <span className="text-muted-foreground text-sm font-bold tracking-wider border-2 border-muted-foreground/30 rounded-lg px-3 py-1">
                      已售出
                    </span>
                  </div>
                </div>
              ) : null}
              <div className="p-4">
              <div className="flex items-start justify-between mb-2">
                <div className="flex items-center gap-1.5 flex-wrap">
                  <span className={`flex items-center gap-1 px-2 py-0.5 rounded-md text-[10px] font-medium ${
                    item.type === "sell" ? "bg-emerald-500/10 text-emerald-500" :
                    item.type === "buy" ? "bg-blue-500/10 text-blue-500" :
                    "bg-primary/10 text-primary"
                  }`}>
                    {getTypeInfo(item.type).icon}
                    {getTypeInfo(item.type).label}
                  </span>
                  {item.status === "sold" ? (
                    <span className="flex items-center gap-1 px-2 py-0.5 rounded-md text-[10px] font-bold bg-red-500 text-white">
                      已售
                    </span>
                  ) : (
                    <span className="flex items-center gap-1 px-2 py-0.5 rounded-md text-[10px] font-medium bg-emerald-500/15 text-emerald-600">
                      <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
                      在售
                    </span>
                  )}
                </div>
                {item.price && (
                  <span className={`text-sm font-bold ${item.status === "sold" ? "text-muted-foreground line-through" : "text-primary"}`}>¥{item.price.toLocaleString()}</span>
                )}
              </div>
              <h3 className="font-medium text-sm mb-1.5">{item.title}</h3>
              {item.description && (
                <p className="text-xs text-muted-foreground line-clamp-2 mb-3">{item.description}</p>
              )}
              <div className="flex items-center gap-3 text-[10px] text-muted-foreground/70">
                <span className="flex items-center gap-1">
                  <User className="w-3 h-3" />
                  {item.user?.name}
                </span>
                <span className="flex items-center gap-1">
                  <Clock className="w-3 h-3" />
                  {new Date(item.createdAt).toLocaleString("zh-CN", {
                    year: "numeric", month: "2-digit", day: "2-digit", hour: "2-digit", minute: "2-digit", second: "2-digit"
                  })}
                </span>
              </div>
              </div>
            </div>
          )})}
        </div>
      )}
    </div>
  );
}
