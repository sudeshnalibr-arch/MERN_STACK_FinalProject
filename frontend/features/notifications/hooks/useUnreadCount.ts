import { useQuery } from "@tanstack/react-query";
import { getUnreadCount } from "../notification.api";
import { notificationKeys } from "../notification.keys";

export function useUnreadCount() {
  return useQuery({
    queryKey: notificationKeys.unreadCount(),
    queryFn: getUnreadCount,
    refetchInterval: 30000,
  });
}