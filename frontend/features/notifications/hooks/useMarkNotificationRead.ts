import { useMutation, useQueryClient } from "@tanstack/react-query";

import { markNotificationRead } from "../notification.api";
import { notificationKeys } from "../notification.keys";

export function useMarkNotificationRead() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: markNotificationRead,

    onSuccess: () => {
      queryClient.invalidateQueries({
        queryKey: notificationKeys.all,
      });
    },
  });
}