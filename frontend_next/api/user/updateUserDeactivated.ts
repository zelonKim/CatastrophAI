import { client } from "@/api/client";
import { UpdateUserDeactivatedDto } from "@/types/user/UpdateUserDeactivatedDto";

export const updateUserDeactivated = async ({
  userId,
  deactivated,
}: UpdateUserDeactivatedDto) => {
  const response = await client.patch(`/users/${userId}/deactivated`, {
    deactivated,
  });
  return response.data;
};
