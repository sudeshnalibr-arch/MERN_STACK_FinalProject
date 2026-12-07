// import type { MessageFilters } from "./messages.types";

// export const messageKeys = {
//   all: ["messages"] as const,

//   lists: () => [...messageKeys.all, "list"] as const,

//   conversation: (
//     conversationId: string,
//     filters?: MessageFilters
//   ) =>
//     [
//       ...messageKeys.lists(),
//       conversationId,
//       filters,
//     ] as const,

//   details: () => [...messageKeys.all, "detail"] as const,

//   detail: (messageId: string) =>
//     [...messageKeys.details(), messageId] as const,
// };


import type { MessageFilters } from "./messages.types";

export const messageKeys = {
  all: ["messages"] as const,

  lists: () => [...messageKeys.all, "list"] as const,

  // Prefix for all message queries belonging to one conversation.
  conversationPrefix: (conversationId: string) =>
    [...messageKeys.lists(), conversationId] as const,

  conversation: (
    conversationId: string,
    filters?: MessageFilters
  ) =>
    [
      ...messageKeys.conversationPrefix(conversationId),
      filters,
    ] as const,

  details: () => [...messageKeys.all, "detail"] as const,

  detail: (messageId: string) =>
    [...messageKeys.details(), messageId] as const,
};

