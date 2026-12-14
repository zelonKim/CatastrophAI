import { client } from "@/api/client";
import { ReportItem } from "@/types/report/ReportItem";

export const getUserReports = async (): Promise<ReportItem[]> => {
  const response = await client.get<ReportItem[]>("/report");
  return response.data;
};
