import { client } from "@/api/client";

export const signPact = async (pactId: string) => {
  const response = await client.post(`/pact/${pactId}/sign`);
  return response.data;
};
