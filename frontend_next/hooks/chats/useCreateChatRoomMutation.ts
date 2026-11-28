import { useMutation, useQueryClient } from "@tanstack/react-query";
import { useRouter } from "next/navigation";
import { AxiosError } from "axios";
import { createChatRoom } from "@/api/chats/createChatRoom";


export const useCreateChatRoomMutation = () => {
  const queryClient = useQueryClient();
  const router = useRouter();

  return useMutation({
    mutationFn: createChatRoom,
    onSuccess: (res) => {

      queryClient.invalidateQueries({ queryKey: ["chats"] });

      const roomId = res.chatRoom?.id;
      if (roomId) {
        router.push(`/chats/${roomId}`);
      } else {
        router.push("/chats");
      }
    },
    onError: (err: AxiosError<{ message?: string }>) => {
      alert(err.response?.data?.message || "Failed to create chat room.");
    },
  });
};
