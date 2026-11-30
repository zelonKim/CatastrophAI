import { client } from "@/api/client";

export const deleteMyAccount = async () => {
  const response = await client.delete("/users/me");
  return response.data;
};
