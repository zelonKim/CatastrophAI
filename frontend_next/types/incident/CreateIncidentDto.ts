export interface CreateIncidentDto {
  title: string;
  summary: string;
  detail: string;
  category: string;
  occurredAt: string;
  country: string;
  impactScale?: string;
  sourceUrl?: string;
}
