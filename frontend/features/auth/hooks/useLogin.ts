import { useMutation } from "@tanstack/react-query";

import { loginUser } from "../auth.api";
import type {
  LoginCredentials,
  AuthResponse,
} from "../auth.types";

export default function useLogin() {
  return useMutation<AuthResponse, Error, LoginCredentials>({
    mutationFn: loginUser,
  });
}