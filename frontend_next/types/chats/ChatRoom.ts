import { UserProfile } from "../user/UserProfile";

export interface ChatRoom {
  id: string;
  title: string;
  description: string;
  host: UserProfile;
  lastMessage: {
    sender: string;
    avatarUrl?: string;
    text?: string;
    image?: string;
    time: string;
  };
}
