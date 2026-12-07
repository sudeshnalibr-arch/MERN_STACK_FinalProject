import { useMutation, useQueryClient } from "@tanstack/react-query";

import { markAllNotificationsRead } from "../notification.api";
import { notificationKeys } from "../notification.keys";

export function useMarkAllNotificationsRead() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: markAllNotificationsRead,

    onSuccess: () => {
      queryClient.invalidateQueries({
        queryKey: notificationKeys.all,
      });
    },
  });
}