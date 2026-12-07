
import AuthPageShell from "@/features/auth/components/AuthPageShell";
import ForgotPasswordForm from "@/features/auth/components/ForgotPasswordForm";

export default function ForgotPasswordPage() {
  return (
    <AuthPageShell
      title="Forgot Password?"
      description="Enter your registered email address. We'll send you instructions to reset your password."
    >
      <ForgotPasswordForm />
    </AuthPageShell>
  );
}
