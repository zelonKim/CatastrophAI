export interface UserProfileDetail {
  id: string;
  email: string;
  nickname: string;
  avatarUrl?: string;
  bio?: string;
  country: string;
  role: "USER" | "ADMIN";
  createdAt: string;
  posts?: {
    id: string;
    title: string;
    createdAt: string;
    _count: {
      upvotes: number; 
    };
  }[];
  incidents?: {
    id: string;
    title: string;
    status: string;
    createdAt: string;
  }[];
  chatRoomHost?: { id: string; title: string; createdAt: string }[];
}
