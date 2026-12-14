import { useMutation, useQueryClient } from "@tanstack/react-query";
import type { AxiosError } from "axios";
import { updateUserDeactivated } from "@/api/user/updateUserDeactivated";
import { UpdateUserDeactivatedDto } from "@/types/user/UpdateUserDeactivatedDto";
import { ServerError } from "@/types/common/ServerError";

export const useDeactivateUserMutation = (
  onSuccessCallback?: (variables: UpdateUserDeactivatedDto) => void,
) => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: updateUserDeactivated,
    onSuccess: (data, variables) => {
      queryClient.invalidateQueries({ queryKey: ["all-users"] });
      onSuccessCallback?.(variables);
      alert(data?.message || "User account status updated successfully.");
    },
    onError: (err: AxiosError<ServerError>) => {
      const message =
        err.response?.data?.message || "Failed to update user status.";
      alert(Array.isArray(message) ? message.join(", ") : message);
    },
  });
};
