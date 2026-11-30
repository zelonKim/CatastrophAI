import { useMutation, useQueryClient } from "@tanstack/react-query";
import { useRouter } from "next/navigation";
import { AxiosError } from "axios";
import { deleteIncident } from "@/api/incident/deleteIncident";
import { ServerError } from "@/types/common/ServerError";

export const useDeleteIncidentMutation = () => {
  const queryClient = useQueryClient();
  const router = useRouter();

  return useMutation({
    mutationFn: deleteIncident,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["incidents"] });
      router.push("/incidents");
    },
    onError: (error: AxiosError<ServerError>) => {
      const message =
        error.response?.data?.message || "Failed to delete incident.";
      alert(message);
    },
  });
};
