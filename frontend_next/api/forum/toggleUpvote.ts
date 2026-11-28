import { client } from "@/api/client";

export const toggleUpvote = async (postId: string) => {
  const res = await client.post(`/posts/${postId}/upvote`);
  return res.data;
};
