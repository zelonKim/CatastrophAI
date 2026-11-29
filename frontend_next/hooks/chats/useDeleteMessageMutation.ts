import { deleteMessage } from "@/api/chats/deleteMessage";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { AxiosError } from "axios";

interface UseDeleteMessageOptions {
  roomId: string;
}

export function useDeleteMessageMutation({ roomId }: UseDeleteMessageOptions) {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: deleteMessage,

    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["chatRoom", roomId] });
      queryClient.invalidateQueries({ queryKey: ["chatRooms"] });
    },

    onError: (err: AxiosError<{ message?: string }>) => {
      alert(err.response?.data?.message || "Failed to delete message.");
    },
  });
}
