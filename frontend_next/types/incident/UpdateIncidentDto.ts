import { IncidentStatus } from "./IncidentStatus";

export interface UpdateIncidentDto {
  title?: string;
  summary?: string;
  detail?: string;
  category?: string;
  occurredAt?: string;
  country?: string;
  impactScale?: string;
  sourceUrl?: string;
  status?: IncidentStatus
}