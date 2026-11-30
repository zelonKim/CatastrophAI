import { useMutation } from "@tanstack/react-query";
import { useRouter } from "next/navigation";
import { AxiosError } from "axios";
import { setAccessToken } from "@/api/token";
import { loginApi } from "@/api/auth/loginApi";
import { ServerError } from "@/types/common/ServerError";

interface UseLoginMutationProps {
  onErrorCallback?: (errorMessage: string) => void;
}

export const useLoginMutation = ({
  onErrorCallback,
}: UseLoginMutationProps = {}) => {
  const router = useRouter();

  return useMutation({
    mutationFn: loginApi,
    onSuccess: async (data) => {
      await setAccessToken(data.accessToken);
      router.replace("/");
    },
    onError: (err: AxiosError<ServerError>) => {
      const responseData = err.response?.data;

      let errorMessage = "Invalid email or password.";
      if (responseData?.message) {
        errorMessage = Array.isArray(responseData.message)
          ? responseData.message[0]
          : responseData.message;
      } else if (err.message) {
        errorMessage = err.message;
      }

      if (onErrorCallback) {
        onErrorCallback(errorMessage);
      }
    },
  });
};
