export interface UserSession {
  id: string;
  name: string;
  account: string;
  roomNumber: string;
  roomArea: string;
  roomBuilding: number;
  roomUnit: string;
  role: "admin" | "committee" | "property" | "resident";
  status: "active" | "disabled";
  invitedBy?: string;
  nameUpdatedAt?: string | null;
}

export interface InviteCodeRecord {
  id: string;
  code: string;
  type: string;
  generatedBy: string;
  expiresAt: string;
  createdAt: string;
}

export interface GroupRecord {
  id: string;
  name: string;
  description?: string;
  coverImage?: string;
  type: string;
  isPublic: boolean;
  createdBy: string;
  createdAt: string;
  _count?: { members: number };
}

export interface MessageRecord {
  id: string;
  groupId: string;
  userId: string;
  content: string;
  type: string;
  createdAt: string;
  sender: {
    id: string;
    name: string;
    avatar?: string;
  };
}

export interface VoteRecord {
  id: string;
  title: string;
  description?: string;
  options: string[];
  type: "single" | "multiple" | "score";
  permissions: string;
  endAt: string;
  createdBy: string;
  createdAt: string;
  _count?: { records: number };
}

export interface MarketItemRecord {
  id: string;
  type: string;
  category: string;
  title: string;
  description: string;
  price?: number;
  images: string[];
  contact?: string;
  status: string;
  userId: string;
  createdAt: string;
  user: {
    id: string;
    name: string;
    avatar?: string;
  };
}

export interface AnnouncementRecord {
  id: string;
  title: string;
  content: string;
  category: string;
  isPinned: boolean;
  createdBy: string;
  createdAt: string;
  creator: {
    name: string;
  };
}
