export type NotificationType =
  | "application"
  | "interview"
  | "message"
  | "assessment"
  | "job"
  | "system";

export type RelatedModel =
  | "Application"
  | "Interview"
  | "Conversation"
  | "Assessment"
  | "Job";

export interface NotificationSender {
  _id: string;
  name?: string;
  profileImage?: string;
}

export interface AppNotification {
  _id: string;
  recipientId: string;
  senderId?: string | NotificationSender | null;
  type: NotificationType;
  title: string;
  message: string;
  relatedId?: string | null;
  relatedModel?: RelatedModel | null;
  link?: string;
  isRead: boolean;
  readAt?: string | null;
  createdAt: string;
  updatedAt: string;
}

export interface NotificationListResponse {
  success?: boolean;
  message?: string;
  notifications: AppNotification[];
  unreadCount: number;
  total: number;
  page: number;
  totalPages: number;
}

export interface UnreadCountResponse {
  success?: boolean;
  message?: string;
  data?: {
    unreadCount: number;
  };
  unreadCount?: number;
}