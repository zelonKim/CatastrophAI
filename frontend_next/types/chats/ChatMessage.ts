import { Sender } from "./Sender";

export interface ChatMessage {
  id: string;
  content?: string | null;
  imageUrl?: string | null;
  roomId: string;
  senderId: string;
  sender: Sender | null;
  createdAt: string;
}