import { client } from "@/api/client";
import { IncidentItem } from "@/types/incident/IncidentItem";

export const getIncidents = async (): Promise<IncidentItem[]> => {
  const response = await client.get("/incidents");
  return response.data;
};
