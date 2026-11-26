import { client } from "@/api/client";
import { CreatePactDto } from "@/types/pact/CreatePactDto";

export const createPact = async (createPactPayload: CreatePactDto) => {
  const response = await client.post("/pact", {
    title: createPactPayload.title,
    category: createPactPayload.category,
    statement: createPactPayload.statement,
    goal: createPactPayload.goal,
  });
  return response.data;
};
