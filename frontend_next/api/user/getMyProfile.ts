import { client } from "@/api/client";
import { UserProfile } from "@/types/user/UserProfile";

export const getMyProfile = async (): Promise<UserProfile> => {
  const response = await client.get("/users/me");
  return response.data;
};
