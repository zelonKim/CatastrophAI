export interface CommentItem {
  id: string;
  content: string;
  createdAt: string;
  author: {
    id: string;
    nickname: string;
    avatarUrl?: string;
    email: string;
    country: string;
  } | null;
}
