
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { deleteUser } from "../users.api";
import { usersKeys } from "../users.keys";

export default function useDeleteUser() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (userId: string) => deleteUser(userId),

    onSuccess: (_, userId) => {
      queryClient.invalidateQueries({
        queryKey: usersKeys.lists(),
      });

      queryClient.removeQueries({
        queryKey: usersKeys.detail(userId),
      });
    },
  });
}
