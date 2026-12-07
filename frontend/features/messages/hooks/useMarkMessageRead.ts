import {
  useMutation,
  useQueryClient,
} from "@tanstack/react-query";

import { markMessageAsRead } from "../messages.api";
import { messageKeys } from "../messages.keys";

export const useMarkMessageRead = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (messageId: string) =>
      markMessageAsRead(messageId),

    onSuccess: () => {
      queryClient.invalidateQueries({
        queryKey: messageKeys.lists(),
      });
    },
  });
};