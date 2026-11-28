import { client } from "@/api/client";

export const getAllChatRooms = async () => {
  const res = await client.get("/chats/rooms");
  return res.data;
};
