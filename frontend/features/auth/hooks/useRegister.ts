
import { useMutation } from "@tanstack/react-query";

import { registerUser } from "../auth.api";

import type { RegisterData } from "../auth.types";

export default function useRegister() {
  return useMutation({
    mutationFn: (data: RegisterData) => registerUser(data),
  });
}
