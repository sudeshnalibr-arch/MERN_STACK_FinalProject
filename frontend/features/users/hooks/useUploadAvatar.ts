
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { uploadAvatar } from "../users.api";
import { usersKeys } from "../users.keys";
import { authKeys } from "@/features/auth/auth.keys";

export default function useUploadAvatar() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (file: File) => uploadAvatar(file),

    onSuccess: (response) => {
      queryClient.setQueryData(
        usersKeys.detail(response.user._id),
        response
      );

      queryClient.setQueryData(
        usersKeys.profile(),
        response
      );

      queryClient.invalidateQueries({
        queryKey: authKeys.currentUser(),
      });
    },
  });
}
