import { client } from "@/api/client";
import { ChatRoomDetail } from "@/types/chats/ChatRoomDetail";

export const getChatRoomDetail = async (
  roomId: string,
): Promise<ChatRoomDetail> => {
  const res = await client.get(`/chats/room/${roomId}`);
  return res.data;
};
