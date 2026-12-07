import axiosInstance from "@/lib/axios";

import type {
  Message,
  SendMessageData,
  MessageFilters,
  MessagesResponse,
  MessageApiResponse,
  MessageListApiResponse,
  MarkConversationReadResponse,
} from "./messages.types";

// Send a message
export const sendMessage = async (
  payload: SendMessageData
): Promise<Message> => {
  const { data } =
    await axiosInstance.post<MessageApiResponse>(
      "/messages",
      payload
    );

  return data.data;
};

// Get messages of a conversation
export const getMessages = async (
  conversationId: string,
  filters?: MessageFilters
): Promise<MessagesResponse> => {
  const { data } =
    await axiosInstance.get<MessageListApiResponse>(
      `/messages/conversation/${conversationId}`,
      { params: filters }
    );

  return {
    messages: data.data,
    pagination: data.pagination,
  };
};

// Get a single message
export const getMessageById = async (
  messageId: string
): Promise<Message> => {
  const { data } =
    await axiosInstance.get<MessageApiResponse>(
      `/messages/${messageId}`
    );

  return data.data;
};

// Mark one message as read
export const markMessageAsRead = async (
  messageId: string
): Promise<Message> => {
  const { data } =
    await axiosInstance.patch<MessageApiResponse>(
      `/messages/${messageId}/read`
    );

  return data.data;
};

// Mark all messages in a conversation as read
export const markConversationAsRead = async (
  conversationId: string
): Promise<MarkConversationReadResponse> => {
  const { data } = await axiosInstance.patch<{
    success: boolean;
    message: string;
    data: MarkConversationReadResponse;
  }>(`/messages/conversation/${conversationId}/read`);

  return data.data;
};

// Delete a message
export const deleteMessage = async (
  messageId: string
): Promise<Message> => {
  const { data } =
    await axiosInstance.delete<MessageApiResponse>(
      `/messages/${messageId}`
    );

  return data.data;
};