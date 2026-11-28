import { client } from "@/api/client";

export const deleteChatRoom = async (roomId: string): Promise<void> => {
  await client.delete(`/chats/room/${roomId}`);
};
