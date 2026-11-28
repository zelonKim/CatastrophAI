import { client } from "@/api/client";

export const getPostDetail = async (postId: string) => {
  const res = await client.get(`/posts/${postId}`);
  return res.data;
};
