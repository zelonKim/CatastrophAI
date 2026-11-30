import { useMutation, useQueryClient } from "@tanstack/react-query";
import { createComment } from "@/api/incident/createComment";
import { AxiosError } from "axios";
import { ServerError } from "@/types/common/ServerError";

export const useCreateCommentMutation = (incidentId: string) => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: createComment,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["incident", incidentId] });
    },
    onError: (error: AxiosError<ServerError>) => {
      const errorMessage =
        error.response?.data?.message || "Failed to post comment.";
      alert(errorMessage);
    },
  });
};
