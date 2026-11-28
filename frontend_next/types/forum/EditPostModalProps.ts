export interface EditPostModalProps {
  isOpen: boolean;
  onClose: () => void;
  post: {
    id: string;
    title: string;
    content: string;
    externalUrl?: string | null;
    thumbnail?: string | null;
  };
}
