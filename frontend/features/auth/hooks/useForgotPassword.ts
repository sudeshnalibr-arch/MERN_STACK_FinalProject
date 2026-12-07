import { useMutation } from "@tanstack/react-query";
import { forgotPassword } from "../auth.api";

export default function useForgotPassword() {
  return useMutation({
    mutationFn: (email: string) =>
      forgotPassword(email),
  });
}