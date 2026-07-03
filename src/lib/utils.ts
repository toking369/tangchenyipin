export function formatRoomNumber(area: string, building: number, unit: string): string {
  return `${area}${building}-${unit}`;
}

export function generateInviteCode(): string {
  const chars = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
  let result = "";
  for (let i = 0; i < 8; i++) {
    result += chars.charAt(Math.floor(Math.random() * chars.length));
  }
  return result;
}

export function cn(...inputs: (string | undefined | null | false)[]): string {
  return inputs.filter(Boolean).join(" ");
}

export const ROOM_CONFIG = {
  areas: ["B", "C"] as const,
  buildings: {
    B: [1, 2, 3, 4] as const,
    C: Array.from({ length: 30 }, (_, i) => i + 1) as readonly number[],
  },
} as const;

export const MARKET_CATEGORIES = [
  { value: "furniture", label: "家具" },
  { value: "electronics", label: "数码电器" },
  { value: "clothing", label: "服饰箱包" },
  { value: "beauty", label: "美妆个护" },
  { value: "kids", label: "母婴儿童" },
  { value: "books", label: "图书文具" },
  { value: "sports", label: "运动户外" },
  { value: "home", label: "家居日用" },
  { value: "kitchen", label: "厨具餐具" },
  { value: "car", label: "汽车用品" },
  { value: "pet", label: "宠物用品" },
  { value: "plant", label: "绿植花卉" },
  { value: "instrument", label: "乐器" },
  { value: "toy", label: "玩具收藏" },
  { value: "gift", label: "礼品赠送" },
  { value: "other", label: "其他" },
] as const;

export const MARKET_TYPES = [
  { value: "sell", label: "出售" },
  { value: "buy", label: "求购" },
  { value: "exchange", label: "置换" },
] as const;

export const FORUM_TYPES = [
  { value: "discussion", label: "讨论" },
  { value: "help", label: "求助" },
  { value: "share", label: "分享" },
  { value: "activity", label: "活动" },
  { value: "suggestion", label: "建议" },
] as const;

export const FORUM_CATEGORIES = [
  { value: "feedback", label: "功能建议" },
  { value: "carpool", label: "顺风车" },
  { value: "daily", label: "生活闲聊" },
  { value: "help", label: "邻里互助" },
  { value: "suggestion", label: "社区建议" },
  { value: "activity", label: "活动组织" },
  { value: "food", label: "美食分享" },
  { value: "pet", label: "宠物天地" },
  { value: "fitness", label: "运动健身" },
  { value: "kids", label: "育儿交流" },
  { value: "home", label: "装修家居" },
  { value: "tech", label: "数码科技" },
  { value: "plant", label: "种植园艺" },
  { value: "other", label: "其他" },
] as const;
