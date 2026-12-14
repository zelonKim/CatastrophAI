import { client } from "@/api/client";
import { AllUserItem } from "@/types/user/AllUserItem";

export const getAllUsers = async (): Promise<AllUserItem[]> => {
  const response = await client.get<AllUserItem[]>("/users/all");
  return response.data;
};
