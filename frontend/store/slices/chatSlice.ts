
import { createSlice, type PayloadAction } from "@reduxjs/toolkit";

interface ChatState {
  activeConversationId: string | null;
  onlineUsers: string[];
  typingUsers: string[];
  unreadCounts: Record<string, number>;
}

const initialState: ChatState = {
  activeConversationId: null,
  onlineUsers: [],
  typingUsers: [],
  unreadCounts: {},
};

const chatSlice = createSlice({
  name: "chat",
  initialState,
  reducers: {
    setActiveConversation: (
      state,
      action: PayloadAction<string | null>
    ) => {
      state.activeConversationId = action.payload;

      if (action.payload) {
        state.unreadCounts[action.payload] = 0;
      }
    },

    setOnlineUsers: (state, action: PayloadAction<string[]>) => {
      state.onlineUsers = action.payload;
    },

    addOnlineUser: (state, action: PayloadAction<string>) => {
      if (!state.onlineUsers.includes(action.payload)) {
        state.onlineUsers.push(action.payload);
      }
    },

    removeOnlineUser: (state, action: PayloadAction<string>) => {
      state.onlineUsers = state.onlineUsers.filter(
        (userId) => userId !== action.payload
      );
    },

    setTypingUsers: (state, action: PayloadAction<string[]>) => {
      state.typingUsers = action.payload;
    },

    addTypingUser: (state, action: PayloadAction<string>) => {
      if (!state.typingUsers.includes(action.payload)) {
        state.typingUsers.push(action.payload);
      }
    },

    removeTypingUser: (state, action: PayloadAction<string>) => {
      state.typingUsers = state.typingUsers.filter(
        (userId) => userId !== action.payload
      );
    },

    incrementUnreadCount: (
      state,
      action: PayloadAction<string>
    ) => {
      const conversationId = action.payload;

      if (conversationId !== state.activeConversationId) {
        state.unreadCounts[conversationId] =
          (state.unreadCounts[conversationId] ?? 0) + 1;
      }
    },

    clearUnreadCount: (
      state,
      action: PayloadAction<string>
    ) => {
      state.unreadCounts[action.payload] = 0;
    },

    resetChat: () => initialState,
  },
});

export const {
  setActiveConversation,
  setOnlineUsers,
  addOnlineUser,
  removeOnlineUser,
  setTypingUsers,
  addTypingUser,
  removeTypingUser,
  incrementUnreadCount,
  clearUnreadCount,
  resetChat,
} = chatSlice.actions;

export default chatSlice.reducer;
