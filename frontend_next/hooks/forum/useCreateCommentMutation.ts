import { createComment } from "@/api/forum/createComment";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { AxiosError } from "axios";

export const useCreateCommentMutation = (
  postId: string,
  onSuccessCallback?: () => void,
) => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (content: string) => createComment({ postId, content }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["post", postId] });
      if (onSuccessCallback) {
        onSuccessCallback();
      }
    },
    onError: (err: AxiosError<{ message?: string }>) => {
      alert(err.response?.data?.message || "Failed to add comment.");
    },
  });
};
