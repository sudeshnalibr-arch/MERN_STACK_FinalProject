// import { useQuery } from "@tanstack/react-query";

// import { getMessages } from "../messages.api";
// import { messageKeys } from "../messages.keys";
// import type { MessageFilters } from "../messages.types";

// export const useMessages = (
//   conversationId: string,
//   filters?: MessageFilters
// ) => {
//   return useQuery({
//     queryKey: messageKeys.conversation(
//       conversationId,
//       filters
//     ),

//     queryFn: () => getMessages(conversationId, filters),

//     enabled: Boolean(conversationId),

//     staleTime: 30 * 1000,
//   });
// };


import { useQuery } from "@tanstack/react-query";

import { getMessages } from "../messages.api";
import { messageKeys } from "../messages.keys";
import type { MessageFilters } from "../messages.types";

export const useMessages = (
  conversationId: string,
  filters?: MessageFilters
) => {
  return useQuery({
    queryKey: messageKeys.conversation(conversationId, filters),
    queryFn: () => getMessages(conversationId, filters),
    enabled: Boolean(conversationId),
    staleTime: 30 * 1000,
  });
};
