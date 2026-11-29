import { useMutation, useQueryClient } from "@tanstack/react-query";
import { updateMyProfile } from "@/api/user/updateMyProfile";

import { AxiosError } from "axios";

interface UseUpdateProfileOptions {
  onSuccessCallback?: () => void;
}

export function useUpdateProfileMutation({
  onSuccessCallback,
}: UseUpdateProfileOptions = {}) {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: updateMyProfile,

    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["myProfile"] });
      queryClient.invalidateQueries({ queryKey: ["myProfileDetail"] });
      onSuccessCallback?.();
    },

    onError: (err: AxiosError<{ message?: string }>) => {
      alert(err.response?.data?.message || "Failed to update profile.");
    },
  });
}
