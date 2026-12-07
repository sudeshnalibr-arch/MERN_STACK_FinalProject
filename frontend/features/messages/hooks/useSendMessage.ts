// import {
//   useMutation,
//   useQueryClient,
// } from "@tanstack/react-query";

// import { sendMessage } from "../messages.api";
// import { messageKeys } from "../messages.keys";
// import type { SendMessageData } from "../messages.types";

// export const useSendMessage = () => {
//   const queryClient = useQueryClient();

//   return useMutation({
//     mutationFn: (payload: SendMessageData) =>
//       sendMessage(payload),

//     onSuccess: (_, variables) => {
//       queryClient.invalidateQueries({
//         queryKey: messageKeys.lists(),
//       });

//       queryClient.invalidateQueries({
//         queryKey: ["conversations"],
//       });
//     },
//   });
// };


import { useMutation, useQueryClient } from "@tanstack/react-query";

import { sendMessage } from "../messages.api";
import { messageKeys } from "../messages.keys";
import { conversationKeys } from "@/features/conversations/conversation.keys";
import type { SendMessageData } from "../messages.types";

export const useSendMessage = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (payload: SendMessageData) => sendMessage(payload),

    onSuccess: async (_, variables) => {
      await Promise.all([
        queryClient.invalidateQueries({
          queryKey: messageKeys.conversationPrefix(
            variables.conversationId
          ),
        }),
        queryClient.invalidateQueries({
          queryKey: conversationKeys.lists(),
        }),
      ]);
    },
  });
};
