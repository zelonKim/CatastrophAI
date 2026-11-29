import { client } from "@/api/client";
import { SendMessageDto } from "@/types/chats/SendMessageDto";

export const sendMessage = async ({
  roomId,
  sendMessagePayload,
}: {
  roomId: string;
  sendMessagePayload: SendMessageDto;
}) => {
  const res = await client.post(`/chats/${roomId}/message`, sendMessagePayload);
  return res.data;
};
