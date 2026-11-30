import { useMutation } from "@tanstack/react-query";
import { useRouter } from "next/navigation";
import { setAccessToken } from "@/api/token";
import { signupApi } from "@/api/auth/signupApi";
import { AxiosError } from "axios";
import { ServerError } from "@/types/common/ServerError";

interface UseSignupMutationProps {
  onErrorCallback?: (errorMessage: string) => void;
}

export const useSignupMutation = ({
  onErrorCallback,
}: UseSignupMutationProps = {}) => {
  const router = useRouter();

  return useMutation({
    mutationFn: signupApi,
    onSuccess: async (data) => {
      await setAccessToken(data.accessToken);
      router.replace("/");
    },
    onError: (err: AxiosError<ServerError>) => {
      const responseData = err.response?.data;

      let errorMessage = "An unexpected error occurred.";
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
