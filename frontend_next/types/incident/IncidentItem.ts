export interface IncidentItem {
  id: string;
  title: string;
  summary: string;
  category: string;
  occurredAt: string;
  country: string;
  impactScale?: string;
  sourceUrl?: string;
  status: "PENDING" | "VERIFIED" | "REJECTED";
  authorId: string;
  author: {
    id: string;
    nickname: string;
    avatarUrl?: string;
  };
  createdAt: string;
  _count: {
    comments: number;
  };
}
