import { client } from "@/api/client";

export const deleteComment = async (commentId: string): Promise<void> => {
  await client.delete(`/posts/comment/${commentId}`);
};