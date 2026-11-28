import { CommentItem } from "../common/CommentItem";

export interface PostDetail {
  id: string;
  title: string;
  content: string;
  thumbnail: string | null;
  externalUrl: string | null;
  authorId: string;
  author: {
    id: string;
    nickname: string;
    avatarUrl: string | null;
    country: string;
  } | null;
  comments: CommentItem[];
  createdAt: string;
  upvoteCount: number;
  isUpvoteByMe: boolean;
}