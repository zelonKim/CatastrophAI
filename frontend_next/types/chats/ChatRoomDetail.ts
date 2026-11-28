import { ChatMessage } from "./ChatMessage";
import { Sender } from "./Sender";

export interface ChatRoomDetail {
  id: string;
  title: string;
  description: string;
  hostId?: string | null;
  host: Sender | null;
  participants: Sender[];
  messages: ChatMessage[];
}