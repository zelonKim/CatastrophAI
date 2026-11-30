import { useMutation, useQueryClient } from "@tanstack/react-query";
import { AxiosError } from "axios";
import { UpdateIncidentDto } from "@/types/incident/UpdateIncidentDto";
import { updateIncident } from "@/api/incident/updateIncident";
import { ServerError } from "@/types/common/ServerError";

export const useUpdateIncidentMutation = (incidentId: string) => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (updateIncidentPayload: UpdateIncidentDto) =>
      updateIncident(incidentId, updateIncidentPayload),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["incident", incidentId] });
      queryClient.invalidateQueries({ queryKey: ["incidents"] });
      alert("Incident updated successfully.");
    },
    onError: (error: AxiosError<ServerError>) => {
      const message =
        error.response?.data?.message || "Failed to update incident.";
      alert(message);
    },
  });
};
