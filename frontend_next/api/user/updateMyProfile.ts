import { client } from "@/api/client";
import { UpdateProfileDto } from "@/types/user/UpdateProfileDto";

export const updateMyProfile = async (
  updateProfilePayload: UpdateProfileDto,
) => {
  const response = await client.patch("/users/me", updateProfilePayload);
  return response.data;
};
