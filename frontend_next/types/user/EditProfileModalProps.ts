export interface EditProfileModalProps {
  isOpen: boolean;
  onClose: () => void;
  initialData: {
    nickname: string;
    avatarUrl?: string | null;
    bio?: string | null;
    country?: string | null;
  };
}
