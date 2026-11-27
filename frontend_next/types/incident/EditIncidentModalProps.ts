import { IncidentStatus } from "./IncidentStatus";

export interface EditIncidentModalProps {
  isOpen: boolean;
  onClose: () => void;
  isAdmin?: boolean;
  incident: {
    id: string;
    title: string;
    summary: string;
    detail?: string;
    category: string;
    occurredAt: string;
    country: string;
    impactScale?: string;
    sourceUrl?: string;
    status: IncidentStatus;
  };
}
