import { useMutation } from "@tanstack/react-query";
import { sendVerificationCode } from "@/api/auth/sendVerificationCode";
import { AxiosError } from "axios";

interface ErrorResponse {
  message?: string;
}

// 인증번호 전송
export function useSendVerificationMutation(options?: {
  onSuccessCallback?: () => void;
  onErrorCallback?: (msg: string) => void;
}) {
  return useMutation({
    mutationFn: (email: string) => sendVerificationCode(email),
    onSuccess: () => {
      options?.onSuccessCallback?.();
    },
    onError: (err: AxiosError<ErrorResponse>) => {
      const msg =
        err.response?.data?.message || "Failed to send verification code.";
      options?.onErrorCallback?.(msg);
    },
  });
}
