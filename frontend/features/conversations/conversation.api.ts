import axiosInstance from "@/lib/axios";
import type {
  Conversation,
  ConversationListResponse,
  CreateConversationData,
} from "./conversation.types";

export async function getConversations(): Promise<ConversationListResponse> {
  const response = await axiosInstance.get("/conversations");

  return {
    conversations: response.data.data,
    pagination: response.data.pagination,
  };
}

export async function getConversation(
  conversationId: string
): Promise<Conversation> {
  const response = await axiosInstance.get(
    `/conversations/${conversationId}`
  );

  return response.data.data;
}

export async function createConversation(
  payload: CreateConversationData
): Promise<Conversation> {
  const response = await axiosInstance.post("/conversations", payload);

  return response.data.data;
}

// Mark all messages in a conversation as read
export async function markMessagesRead(
  conversationId: string
): Promise<{ modifiedCount: number }> {
  const response = await axiosInstance.patch(
    `/messages/conversation/${conversationId}/read`
  );

  return response.data.data;
}