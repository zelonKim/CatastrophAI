import { useMutation, useQueryClient } from "@tanstack/react-query";
import type { AxiosError } from "axios";
import { updateReportStatus } from "@/api/report/updateReportStatus";
import { ServerError } from "@/types/common/ServerError";
import { UpdateReportStatusDto } from "@/types/report/UpdateReportStatusDto";

export const useUpdateReportMutation = (
  onSuccessCallback?: (variables: UpdateReportStatusDto) => void,
) => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: updateReportStatus,
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({ queryKey: ["user-reports"] });
      onSuccessCallback?.(variables);
      alert("Report status updated successfully.");
    },
    onError: (err: AxiosError<ServerError>) => {
      const message =
        err.response?.data?.message || "Failed to update report status.";
      alert(Array.isArray(message) ? message.join(", ") : message);
    },
  });
};
