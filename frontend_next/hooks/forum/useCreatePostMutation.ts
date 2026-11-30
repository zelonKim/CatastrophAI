import { useMutation, useQueryClient } from "@tanstack/react-query";
import { useRouter } from "next/navigation";
import { AxiosError } from "axios";
import { CreatePostDto } from "@/types/forum/CreatePostDto";
import { createPost } from "@/api/forum/createPost";
import { ServerError } from "@/types/common/ServerError";

export const useCreatePostMutation = () => {
  const queryClient = useQueryClient();
  const router = useRouter();

  return useMutation({
    mutationFn: createPost,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["posts"] });
      router.push("/forum");
    },
    onError: (error: AxiosError<ServerError>) => {
      const resData = error.response?.data?.message;
      const errorMessage = Array.isArray(resData)
        ? resData.join(", ")
        : resData || "Failed to create post.";
      alert(errorMessage);
    },
  });
};
