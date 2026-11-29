import { client } from "@/api/client";

export const deleteMessage = async (messageId: string): Promise<void> => {
  await client.delete(`/chats/message/${messageId}`);
};


