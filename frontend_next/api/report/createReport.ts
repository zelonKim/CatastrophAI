import { client } from "@/api/client";
import { CreateReportDto } from "@/types/report/CreateReportDto";

export const createReport = async (createReportPayload: CreateReportDto) => {
  const response = await client.post("/report", createReportPayload);
  return response.data;
};
