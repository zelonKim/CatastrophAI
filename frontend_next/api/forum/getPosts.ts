import { client } from "@/api/client";
import { PostItem } from "@/types/forum/PostItem";

export const getPosts = async (): Promise<PostItem[]> => {
  const response = await client.get("/posts");
  return response.data;
};
