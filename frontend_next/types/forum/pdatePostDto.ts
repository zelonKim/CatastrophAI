export interface UpdatePostDto {
  title: string;
  content: string;
  externalUrl?: string | null;
  thumbnail?: string | null;
}
