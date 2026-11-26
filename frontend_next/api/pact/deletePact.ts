import { client } from "@/api/client";

export const deletePact = async (pactId: string) => {
  const response = await client.delete(`/pact/${pactId}`);
  return response.data;
};
