import { ReportStatus } from "@/types/report/ReportStatus";

export const STATUS_BADGE_STYLE: Record<ReportStatus, string> = {
  PENDING: "bg-yellow-400/15 text-yellow-300 border-yellow-400/40",
  COMPLETED: "bg-blue-500/15 text-blue-300 border-blue-500/40",
  REJECTED: "bg-rose-500/15 text-rose-300 border-rose-500/40",
};
