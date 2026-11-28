import { getAllChatRooms } from "@/api/chats/getAllChatRooms";
import { useQuery } from "@tanstack/react-query";

export const useChatRoomsQuery = () => {
  return useQuery({
    queryKey: ["chatRooms"],
    queryFn: getAllChatRooms,
    staleTime: 1000 * 60, 
  });
};