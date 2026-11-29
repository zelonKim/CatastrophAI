import { client } from "@/api/client";
import { UserProfileDetail } from "@/types/user/UserProfileDetail";

export const getMyProfileDetail = async (): Promise<UserProfileDetail> => {
  const response = await client.get("/users/me/detail");
  return response.data;
};
