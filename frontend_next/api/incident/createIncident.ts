import { client } from "@/api/client";
import { CreateIncidentDto } from "@/types/incident/CreateIncidentDto";

export const createIncident = async (
  createIncidentPayload: CreateIncidentDto,
) => {
  const response = await client.post("/incidents", createIncidentPayload);
  return response.data;
};
