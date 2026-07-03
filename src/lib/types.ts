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

export interface ActivityRecord {
  id: string;
  title: string;
  description: string;
  startAt: string;
  endAt?: string | null;
  location?: string | null;
  coverImage?: string | null;
  maxAttendees?: number | null;
  fee?: number | null;
  contact?: string | null;
  status: "open" | "closed" | "cancelled";
  createdBy: string;
  createdAt: string;
  updatedAt: string;
  creator: {
    id: string;
    name: string;
    avatar?: string;
    roomNumber?: string;
  };
  _count?: { signups: number };
  signups?: ActivitySignupRecord[];
}

export interface ActivitySignupRecord {
  id: string;
  activityId: string;
  userId: string;
  note?: string | null;
  createdAt: string;
  user: {
    id: string;
    name: string;
    avatar?: string;
    roomNumber?: string;
  };
}


