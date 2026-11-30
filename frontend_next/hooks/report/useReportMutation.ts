import { createReport } from "@/api/report/createReport";
import { useMutation } from "@tanstack/react-query";

import { AxiosError } from "axios";

interface ErrorResponse {
  message?: string;
}

export function useCreateReportMutation(options?: {
  onSuccessCallback?: () => void;
  onErrorCallback?: (msg: string) => void;
}) {
  return useMutation({
    mutationFn: createReport,
    onSuccess: () => {
      alert("Report submitted successfully.");
      options?.onSuccessCallback?.();
    },
    onError: (err: AxiosError<ErrorResponse>) => {
      const msg = err.response?.data?.message || "Failed to submit report.";
      alert(msg);
    },
  });
}
