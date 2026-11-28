export interface EditChatRoomModalProps {
  isOpen: boolean;
  onClose: () => void;
  roomId: string;
  initialTitle: string;
  initialDescription: string;
}