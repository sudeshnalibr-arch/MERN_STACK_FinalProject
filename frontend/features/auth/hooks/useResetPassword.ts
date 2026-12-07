import { useMutation } from "@tanstack/react-query";
import { resetPassword } from "../auth.api";

type ResetPasswordPayload = {
  token: string;
  password: string;
};

export default function useResetPassword() {
  return useMutation({
    mutationFn: ({
      token,
      password,
    }: ResetPasswordPayload) =>
      resetPassword(token, password),
  });
}