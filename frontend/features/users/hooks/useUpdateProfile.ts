
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { updateProfile } from "../users.api";
import { usersKeys } from "../users.keys";
import { authKeys } from "@/features/auth/auth.keys";
import type { UpdateProfileData } from "../users.types";

export default function useUpdateProfile() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (data: UpdateProfileData) => updateProfile(data),

    onSuccess: (response) => {
      queryClient.setQueryData(
        usersKeys.detail(response.user._id),
        response
      );

      queryClient.setQueryData(
        usersKeys.profile(),
        response
      );

      // Refresh the authenticated user cache as well.
      queryClient.invalidateQueries({
        queryKey: authKeys.currentUser(),
      });
    },
  });
}
