import { ReportStatus } from "./ReportStatus";
import { ReportUser } from "./ReportUser";

export interface ReportItem {
  id: string;
  reason: string;
  detail: string;
  status: ReportStatus;
  targetId: string | null;
  target: ReportUser | null;
  reporterId: string | null;
  reporter: ReportUser | null;
  createdAt: string;
}
