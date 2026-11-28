import { useMutation, useQueryClient } from "@tanstack/react-query";
import { deleteChatRoom } from "@/api/chats/deleteChatRoom";
import { useRouter } from "next/navigation";
import { AxiosError } from "axios";

export const useDeleteChatRoomMutation = (roomId: string) => {
  const queryClient = useQueryClient();
  const router = useRouter();

  return useMutation({
    mutationFn: () => deleteChatRoom(roomId),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["chatRooms"] });
      router.push("/chats");
    },
    onError: (err: AxiosError<{ message?: string }>) => {
      alert(err.response?.data?.message || "Failed to delete chat room.");
    },
  });
};
