import { client } from "@/api/client";
import { UpdatePostDto } from "@/types/forum/pdatePostDto";

export const updatePost = async (
  postId: string,
  updatePostPayload: UpdatePostDto,
) => {
  const res = await client.patch(`/posts/${postId}`, updatePostPayload);
  return res.data;
};
