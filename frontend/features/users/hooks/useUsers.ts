
import { useQuery } from "@tanstack/react-query";
import { getUsers } from "../users.api";
import { usersKeys } from "../users.keys";
import type { UserFilters } from "../users.types";

export default function useUsers(filters: UserFilters = {}) {
  return useQuery({
    queryKey: usersKeys.list(filters),
    queryFn: () => getUsers(filters),
    staleTime: 60 * 1000,
  });
}
