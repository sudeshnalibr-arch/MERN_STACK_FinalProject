
export type MessageType = "text" | "image" | "file" | "system";

export interface MessageSender {
  _id: string;
  name: string;
  email?: string;
  profileImage?: string;
  role?: string;
}

export interface MessageAttachment {
  url: string;
  publicId?: string;
  fileName?: string;
  mimeType?: string;
  size?: number;
}

export interface Message {
  _id: string;
  conversationId: string | { _id: string };
  senderId: string | MessageSender;
  messageType: MessageType;
  content: string;
  attachments?: MessageAttachment[];
  attachmentUrl?: string | null;
  isRead?: boolean;
  readAt?: string | null;
  readBy?: string[];
  isEdited?: boolean;
  isDeleted?: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface SendMessageData {
  conversationId: string;
  content: string;
  messageType?: "text" | "image" | "file";
  attachments?: MessageAttachment[];
}

export interface MessageFilters {
  page?: number;
  limit?: number;
  before?: string;
}

export interface MessagePagination {
  total: number;
  page: number;
  limit: number;
  totalPages: number;
  hasMore: boolean;
}

export interface MessagesResponse {
  messages: Message[];
  pagination: MessagePagination;
}

export interface MessageApiResponse {
  success: boolean;
  message: string;
  data: Message;
}

export interface MessageListApiResponse {
  success: boolean;
  message: string;
  data: Message[];
  pagination: MessagePagination;
}

export interface MarkConversationReadResponse {
  modifiedCount: number;
}
