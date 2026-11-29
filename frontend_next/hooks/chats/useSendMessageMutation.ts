import { sendMessage } from "@/api/chats/sendMessage";
import { ChatMessage } from "@/types/chats/ChatMessage";
import { ChatRoomDetail } from "@/types/chats/ChatRoomDetail";
import { SendMessageDto } from "@/types/chats/SendMessageDto";
import { useMutation, useQueryClient } from "@tanstack/react-query";

interface UseSendMessageOptions {
  roomId: string;
  myProfile?: {
    id: string;
    nickname: string;
    avatarUrl?: string | null;
  };
}

export function useSendMessageMutation({
  roomId,
  myProfile,
}: UseSendMessageOptions) {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (sendMessagePayload: SendMessageDto) =>
      sendMessage({ roomId, sendMessagePayload }),

    onMutate: async (newMsgData) => {
      await queryClient.cancelQueries({ queryKey: ["chatRoom", roomId] });

      const previousRoom = queryClient.getQueryData<ChatRoomDetail>([
        "chatRoom",
        roomId,
      ]);

      if (!myProfile) return { previousRoom };

      const optimisticMessage: ChatMessage = {
        id: `temp-${Date.now()}`,
        roomId,
        content: newMsgData.content || null,
        imageUrl: newMsgData.imageUrl || null,
        createdAt: new Date().toISOString(),
        senderId: myProfile.id,
        sender: {
          id: myProfile.id,
          nickname: myProfile.nickname,
          avatarUrl: myProfile.avatarUrl || null,
        },
      };

      queryClient.setQueryData<ChatRoomDetail>(["chatRoom", roomId], (old) => {
        if (!old) return old;
        return {
          ...old,
          messages: [...old.messages, optimisticMessage],
        };
      });

      return { previousRoom };
    },

    onError: (err, newMsgData, context) => {
      if (context?.previousRoom) {
        queryClient.setQueryData(["chatRoom", roomId], context.previousRoom);
      }
      alert("Failed to send message.");
    },

    onSettled: () => {
      queryClient.invalidateQueries({ queryKey: ["chatRoom", roomId] });
      queryClient.invalidateQueries({ queryKey: ["chatRooms"] });
    },
  });
}
