import { client } from "@/api/client";
import { IncidentCommentDto } from "@/types/incident/IncidentCommentDto";

export const createComment = async ({
  incidentId,
  content,
}: IncidentCommentDto) => {
  const response = await client.post(`/incidents/${incidentId}/comment`, {
    content,
  });
  return response.data;
};
