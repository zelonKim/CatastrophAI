import { UserRole } from "./UserRole";

export interface AllUserItem {
  id: string;
  email: string;
  nickname: string;
  avatarUrl: string | null;
  country: string;
  provider: string;
  role: UserRole;
  deactivated: boolean;
  createdAt: string;
}
