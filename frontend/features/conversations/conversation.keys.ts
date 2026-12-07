export const conversationKeys = {
  all: ["conversations"] as const,

  lists: () => [...conversationKeys.all, "list"] as const,

  list: () => [...conversationKeys.lists()] as const,

  details: () => [...conversationKeys.all, "detail"] as const,

  detail: (id: string) =>
    [...conversationKeys.details(), id] as const,

  messages: (id: string) =>
    [...conversationKeys.detail(id), "messages"] as const,
};