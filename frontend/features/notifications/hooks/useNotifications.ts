import { useQuery } from "@tanstack/react-query";
import { getNotifications } from "../notification.api";
import { notificationKeys } from "../notification.keys";

export function useNotifications(page = 1, limit = 20) {
  return useQuery({
    queryKey: notificationKeys.list(page, limit),
    queryFn: () => getNotifications(page, limit),
  });
}