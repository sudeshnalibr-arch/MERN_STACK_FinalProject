
import { useQuery } from "@tanstack/react-query";
import { getUser } from "../users.api";
import { usersKeys } from "../users.keys";

export default function useUser(userId: string) {
  return useQuery({
    queryKey: usersKeys.detail(userId),
    queryFn: () => getUser(userId),
    enabled: Boolean(userId),
    staleTime: 60 * 1000,
  });
}
