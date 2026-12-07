import {
  useMutation,
  useQueryClient,
} from "@tanstack/react-query";

import { deleteMessage } from "../messages.api";
import { messageKeys } from "../messages.keys";

export const useDeleteMessage = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (messageId: string) =>
      deleteMessage(messageId),

    onSuccess: () => {
      queryClient.invalidateQueries({
        queryKey: messageKeys.lists(),
      });

      queryClient.invalidateQueries({
        queryKey: ["conversations"],
      });
    },
  });
};