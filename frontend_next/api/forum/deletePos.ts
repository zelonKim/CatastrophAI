import { client } from "@/api/client";

export const deletePost = async (postId: string): Promise<void> => {
  await client.delete(`/posts/${postId}`);
};
