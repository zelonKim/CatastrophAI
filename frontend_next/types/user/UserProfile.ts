export interface UserProfile {
  id: string;
  email: string;
  nickname: string;
  avatarUrl?: string;
  bio?: string;
  country: string;
  role: "USER" | "ADMIN";
  privacyAgreedAt: Date | null;
  termsAgreedAt: Date | null;
  deactivated: boolean;
}
