import { client } from "../client";

export const deleteComment = async (commentId: string) => {
  const response = await client.delete(`/incidents/comment/${commentId}`);
  return response.data;
};