import { client } from "@/api/client";
import { UpdateIncidentDto } from "@/types/incident/UpdateIncidentDto";

export const updateIncident = async (
  incidentId: string,
  updateIncidentPayload: UpdateIncidentDto,
) => {
  const response = await client.patch(
    `/incidents/${incidentId}`,
    updateIncidentPayload,
  );
  return response.data;
};
