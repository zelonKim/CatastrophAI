import { toggleUpvote } from "@/api/forum/toggleUpvote";
import { PostDetail } from "@/types/forum/PostDetail";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { AxiosError } from "axios";

export const useUpvoteMutation = (postId: string) => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: () => toggleUpvote(postId),
    onMutate: async () => {
      await queryClient.cancelQueries({ queryKey: ["post", postId] });

      const previousPost = queryClient.getQueryData<PostDetail>([
        "post",
        postId,
      ]);

      if (previousPost) {
        queryClient.setQueryData<PostDetail>(["post", postId], {
          ...previousPost,
          isUpvoteByMe: !previousPost.isUpvoteByMe,
          upvoteCount: previousPost.isUpvoteByMe
            ? previousPost.upvoteCount - 1
            : previousPost.upvoteCount + 1,
        });
      }

      return { previousPost };
    },
    onError: (err: AxiosError<{ message?: string }>, _variables, context) => {
      if (context?.previousPost) {
        queryClient.setQueryData(["post", postId], context.previousPost);
      }
      alert(err.response?.data?.message || "Failed to process upvote.");
    },
    onSettled: () => {
      queryClient.invalidateQueries({ queryKey: ["post", postId] });
      queryClient.invalidateQueries({ queryKey: ["posts"] });
      queryClient.invalidateQueries({ queryKey: ["myProfileDetail"] });
    },
  });
};
