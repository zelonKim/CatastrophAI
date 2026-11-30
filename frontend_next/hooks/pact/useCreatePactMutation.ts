import { useMutation, useQueryClient } from "@tanstack/react-query";
import { useRouter } from "next/navigation";
import { AxiosError } from "axios";
import { createPact } from "@/api/pact/createPact";
import { ServerError } from "@/types/common/ServerError";

interface UseCreatePactMutationProps {
  onErrorCallback?: (errorMessage: string) => void;
}

export const useCreatePactMutation = ({
  onErrorCallback,
}: UseCreatePactMutationProps = {}) => {
  const router = useRouter();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: createPact,
    onSuccess: async () => {
      await queryClient.invalidateQueries({ queryKey: ["pacts"] });
      router.push("/pacts");
    },
    onError: (err: AxiosError<ServerError>) => {
      const responseData = err.response?.data;

      let errorMessage = "Failed to create global pact.";
      if (responseData?.message) {
        errorMessage = Array.isArray(responseData.message)
          ? responseData.message[0]
          : responseData.message;
      } else if (err.message) {
        errorMessage = err.message;
      }

      if (onErrorCallback) {
        onErrorCallback(errorMessage);
      }
    },
  });
};
