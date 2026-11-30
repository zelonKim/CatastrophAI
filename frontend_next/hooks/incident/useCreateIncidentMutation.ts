import { useMutation, useQueryClient } from "@tanstack/react-query";
import { useRouter } from "next/navigation";
import { createIncident } from "@/api/incident/createIncident";
import { AxiosError } from "axios";
import { ServerError } from "@/types/common/ServerError";

export const useCreateIncidentMutation = () => {
  const queryClient = useQueryClient();
  const router = useRouter();

  return useMutation({
    mutationFn: createIncident,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["incidents"] });
      router.push("/incidents");
    },
    onError: (error: AxiosError<ServerError>) => {
      const message =
        error?.response?.data?.message || "Failed to report incident.";
      alert(Array.isArray(message) ? message[0] : message);
    },
  });
};
