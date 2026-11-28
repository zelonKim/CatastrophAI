import { client } from "@/api/client";
import { CreateChatRoomDto } from "@/types/chats/CreateChatRoomDto";

export const createChatRoom = async (createChatRoomPayload: CreateChatRoomDto) => {
  const res = await client.post("/chats/room", createChatRoomPayload);
  return res.data;
};
