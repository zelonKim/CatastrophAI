import { client } from "@/api/client";

export const deleteIncident = async (incidentId: string) => {
  const response = await client.delete(`/incidents/${incidentId}`);
  return response.data;
};
