import { verifyCode } from "@/api/auth/verifyCode";
import { useMutation } from "@tanstack/react-query";
import { AxiosError } from "axios";

interface ErrorResponse {
  message?: string;
}

// 인증번호 확인
export function useVerifyCodeMutation(options?: {
  onSuccessCallback?: () => void;
  onErrorCallback?: (msg: string) => void;
}) {
  return useMutation({
    mutationFn: (data: { email: string; code: string }) => verifyCode(data),
    onSuccess: () => {
      options?.onSuccessCallback?.();
    },
    onError: (err: AxiosError<ErrorResponse>) => {
      const msg = err.response?.data?.message || "Invalid verification code.";
      options?.onErrorCallback?.(msg);
    },
  });
}
