import { removeAccessToken } from "@/api/token";
import { deleteMyAccount } from "@/api/user/deleteMyAccount";
import { useMutation } from "@tanstack/react-query";

export function useDeleteMyAccountMutation() {
  return useMutation({
    mutationFn: deleteMyAccount,
    onSuccess: async () => {
      if (typeof window !== "undefined") {
        await removeAccessToken();
        window.location.href = "/login";
      }
    },
    onError: (error: unknown) => {
      const err = error as { response?: { data?: { message?: string } } };
      alert(err?.response?.data?.message || "Failed to delete account.");
    },
  });
}