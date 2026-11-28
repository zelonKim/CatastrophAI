import { useMutation, useQueryClient } from "@tanstack/react-query";
import { deleteComment } from "@/api/forum/deleteComment";
import { AxiosError } from "axios";

export const useDeleteCommentMutation = (postId: string) => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: deleteComment,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["post", postId] });
    },
    onError: (err: AxiosError<{ message?: string }>) => {
      alert(err.response?.data?.message || "Failed to delete comment.");
    },
  });
};
