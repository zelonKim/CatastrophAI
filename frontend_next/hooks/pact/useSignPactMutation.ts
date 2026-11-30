import { signPact } from "@/api/pact/signPact";
import { ServerError } from "@/types/common/ServerError";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { AxiosError } from "axios";

export const useSignPactMutation = (pactId: string) => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: signPact,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["pact", pactId] });
      alert("Successfully signed the Pact.");
    },
    onError: (error: AxiosError<ServerError>) => {
      const message =
        error?.response?.data?.message || "Failed to sign the pact.";
      alert(message);
    },
  });
};
