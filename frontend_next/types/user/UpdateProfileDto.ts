export interface UpdateProfileDto {
  nickname: string;
  country: string;
  avatarUrl?: string | null;
  bio?: string | null;
}
