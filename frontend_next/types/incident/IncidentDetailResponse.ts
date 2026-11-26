import { CommentItem } from "../common/CommentItem";
import { IncidentStatus } from "./IncidentStatus";

export interface IncidentDetailResponse {
  id: string;
  title: string;
  summary: string;
  detail: string;
  category: string;
  occurredAt: string;
  country: string;
  impactScale?: string;
  sourceUrl?: string;
  status: IncidentStatus;
  authorId: string;
  author: {
    id: string;
    nickname: string;
    avatarUrl?: string;
    country: string;
  };
  createdAt: string;
  comments: CommentItem[];
}
