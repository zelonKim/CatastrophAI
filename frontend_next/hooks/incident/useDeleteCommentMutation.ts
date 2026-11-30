import { deleteComment } from "@/api/incident/deleteComment";
import { ServerError } from "@/types/common/ServerError";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { AxiosError } from "axios";

export const useDeleteCommentMutation = (incidentId: string) => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: deleteComment,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["incident", incidentId] });
    },
    onError: (error: AxiosError<ServerError>) => {
      const errorMessage =
        error.response?.data?.message || "Failed to delete comment.";
      alert(errorMessage);
    },
  });
};
