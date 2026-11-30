import { socialLoginApi } from "@/api/auth/socialLoginApi";
import { setAccessToken } from "@/api/token";
import { ServerError } from "@/types/common/ServerError";
import { useMutation } from "@tanstack/react-query";
import { AxiosError } from "axios";
import { useRouter } from "next/navigation";

export const useSocialLoginMutation = () => {
  const router = useRouter();

  return useMutation({
    mutationFn: socialLoginApi,
    onSuccess: async (data) => {
      if (data.accessToken) {
        await setAccessToken(data.accessToken);
        window.dispatchEvent(new Event("auth-state-change"));
      }
      if (data.isNewUser) {
        router.replace("/agreement");
      } else {
        router.replace("/");
      }
    },
    onError: (error: AxiosError<ServerError>) => {
      console.log("=== Social Login Error ===", {
        status: error.response?.status,
        data: error.response?.data,
        message: error.message,
      });
      const errorMessage = error.response?.data?.message;
      alert(errorMessage);
    },
  });
};
