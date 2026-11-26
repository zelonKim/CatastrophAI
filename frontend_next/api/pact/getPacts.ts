import { client } from "@/api/client";
import { PactItem } from "@/types/pact/PactItem";

export const getPacts = async (): Promise<PactItem[]> => {
  const response = await client.get("/pact");
  return response.data;
};
