import { ReportStatus } from "./ReportStatus";

export interface UpdateReportStatusDto {
  id: string;
  status: ReportStatus;
}