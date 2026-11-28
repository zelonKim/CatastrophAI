import { client } from "@/api/client";

export const createComment = async ({ postId, content }: { postId: string; content: string }) => {
  const res = await client.post(`/posts/${postId}/comment`, { content });
  return res.data;
};