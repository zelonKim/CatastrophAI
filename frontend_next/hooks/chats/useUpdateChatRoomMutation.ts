import { updateChatRoom } from "@/api/chats/updateChatRoom";
import { UpdateChatRoomDto } from "@/types/chats/ UpdateChatRoomDto";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { AxiosError } from "axios";

export const useUpdateChatRoomMutation = (
  roomId: string,
  onSuccessCallback?: () => void,
) => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (updateChatRoomPayload: UpdateChatRoomDto) =>
      updateChatRoom(roomId, updateChatRoomPayload),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["chatRoom", roomId] });
      if (onSuccessCallback) {
        onSuccessCallback();
      }
      alert("Chat room updated successfully.");
    },
    onError: (err: AxiosError<{ message?: string }>) => {
      alert(err.response?.data?.message || "Failed to update chat room.");
    },
  });
};
