import { deletePact } from "@/api/pact/deletePact";
import { ServerError } from "@/types/common/ServerError";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { AxiosError } from "axios";
import { useRouter } from "next/navigation";

export const useDeletePactMutation = () => {
  const queryClient = useQueryClient();
  const router = useRouter();

  return useMutation({
    mutationFn: deletePact,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["pacts"] });
      router.push("/pacts");
    },
    onError: (error: AxiosError<ServerError>) => {
      const message =
        error?.response?.data?.message || "Failed to delete pact.";
      alert(message);
    },
  });
};
