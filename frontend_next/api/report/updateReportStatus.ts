import { client } from "@/api/client";
import { UpdateReportStatusDto } from "@/types/report/UpdateReportStatusDto";

export const updateReportStatus = async ({
  id,
  status,
}: UpdateReportStatusDto) => {
  const response = await client.patch(`/report/${id}/status`, { status });
  return response.data;
};
