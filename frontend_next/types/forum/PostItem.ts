import { PostAuthor } from "./PostAuthor";

export interface PostItem {
  id: string;
  title: string;
  content: string;
  thumbnail: string | null;
  externalUrl: string | null;
  authorId: string;
  author: PostAuthor | null;
  upvoteCount: number;
  createdAt: string;
  updatedAt: string;
}
