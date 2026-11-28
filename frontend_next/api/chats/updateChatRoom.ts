import { client } from "@/api/client";
import { UpdateChatRoomDto } from "@/types/chats/ UpdateChatRoomDto";

export const updateChatRoom = async (
  roomId: string,
  updateChatRoomPayload: UpdateChatRoomDto,
) => {
  const res = await client.patch(
    `/chats/room/${roomId}`,
    updateChatRoomPayload,
  );
  return res.data;
};
