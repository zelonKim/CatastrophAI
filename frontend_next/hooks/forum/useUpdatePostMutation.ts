import { updatePost } from "@/api/forum/updatePost";
import { UpdatePostDto } from "@/types/forum/pdatePostDto";
import { useMutation, useQueryClient } from "@tanstack/react-query";

import { AxiosError } from "axios";

export const useUpdatePostMutation = (postId: string) => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (updatePostPayload: UpdatePostDto) =>
      updatePost(postId, updatePostPayload),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["post", postId] });
      queryClient.invalidateQueries({ queryKey: ["posts"] });
    },
    onError: (err: AxiosError<{ message?: string }>) => {
      alert(err.response?.data?.message || "Failed to update post.");
    },
  });
};
