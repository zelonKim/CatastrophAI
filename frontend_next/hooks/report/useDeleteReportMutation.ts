import { useMutation, useQueryClient } from "@tanstack/react-query";
import type { AxiosError } from "axios";
import { ServerError } from "@/types/common/ServerError";
import { deleteReport } from "@/api/report/deleteReport";

export const useDeleteReportMutation = (
  onSuccessCallback?: (deletedId: string) => void,
) => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: deleteReport,
    onSuccess: (_, deletedId) => {
      queryClient.invalidateQueries({ queryKey: ["user-reports"] });
      onSuccessCallback?.(deletedId);
      alert("Report deleted successfully.");
    },
    onError: (err: AxiosError<ServerError>) => {
      const message = err.response?.data?.message || "Failed to delete report.";
      alert(Array.isArray(message) ? message.join(", ") : message);
    },
  });
};
