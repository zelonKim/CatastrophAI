import { CreatePostDto } from "@/types/forum/CreatePostDto";
import { client } from "../client";

export const createPost = async (createPostPayload: CreatePostDto) => {
  const response = await client.post("/posts", createPostPayload);
  return response.data;
};
