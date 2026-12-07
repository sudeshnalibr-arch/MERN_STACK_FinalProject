import axiosInstance from "@/lib/axios";

import type {
  AppNotification,
  NotificationListResponse,
  UnreadCountResponse,
} from "./notification.types";

export async function getNotifications(
  page = 1,
  limit = 20,
): Promise<NotificationListResponse> {
  const response = await axiosInstance.get("/notifications", {
    params: { page, limit },
  });

  const result = response.data;

  const notifications: AppNotification[] =
    Array.isArray(result?.notifications)
      ? result.notifications
      : Array.isArray(result?.data)
        ? result.data
        : Array.isArray(result?.data?.notifications)
          ? result.data.notifications
          : [];

  const pagination = result?.pagination ?? result?.data?.pagination;

  return {
    success: result?.success,
    message: result?.message,
    notifications,
    unreadCount:
      result?.unreadCount ??
      result?.data?.unreadCount ??
      0,
    total:
      pagination?.total ??
      result?.total ??
      notifications.length,
    page:
      pagination?.currentPage ??
      result?.page ??
      page,
    totalPages:
      pagination?.totalPages ??
      result?.totalPages ??
      1,
  };
}

export async function getUnreadCount(): Promise<number> {
  const { data } = await axiosInstance.get<UnreadCountResponse>(
    "/notifications/unread-count",
  );

  return data?.data?.unreadCount ?? data?.unreadCount ?? 0;
}

export async function markNotificationRead(
  notificationId: string,
): Promise<void> {
  await axiosInstance.patch(
    `/notifications/${notificationId}/read`,
  );
}

export async function markAllNotificationsRead(): Promise<void> {
  await axiosInstance.patch("/notifications/read-all");
}