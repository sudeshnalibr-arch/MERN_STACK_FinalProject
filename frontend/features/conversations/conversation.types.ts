export type ConversationType = "direct" | "group";

export interface ConversationParticipant {
  _id: string;
  name: string;
  email: string;
  profileImage?: string;
  role: "candidate" | "recruiter" | "interviewer" | "admin";
  isOnline?: boolean;
  lastSeen?: string;
}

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
  conversationId: string;
  senderId: string | MessageSender;
  content: string;
  messageType: "text" | "image" | "file" | "system";
  attachments?: MessageAttachment[];
  readBy: string[];
  createdAt: string;
  updatedAt: string;
  isEdited?: boolean;
  isDeleted?: boolean;
}

export interface Conversation {
  _id: string;
  participants: ConversationParticipant[];
  type: ConversationType;
  title?: string | null;
  createdBy: string | ConversationParticipant;
  interviewId?: string | null;
  applicationId?: string | null;
  lastMessage?: Message | null;
  lastMessageAt?: string | null;
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
  unreadCount?: number;
}

export interface CreateConversationData {
  participants: string[];
  type: ConversationType;
  title?: string;
  interviewId?: string;
  applicationId?: string;
}

export interface ConversationListResponse {
  conversations: Conversation[];
  pagination: {
    total: number;
    page: number;
    limit: number;
    totalPages: number;
  };
}

export interface MessageListResponse {
  messages: Message[];
  pagination: {
    total: number;
    page: number;
    limit: number;
    totalPages: number;
    hasMore?: boolean;
  };
}

export interface SendMessageData {
  conversationId: string;
  content: string;
  messageType?: "text" | "image" | "file";
  attachments?: MessageAttachment[];
}

export interface TypingPayload {
  conversationId: string;
  userId: string;
  userName?: string;
}

export interface MessageReadPayload {
  conversationId: string;
  messageId?: string;
  userId: string;
  readAt: string;
}