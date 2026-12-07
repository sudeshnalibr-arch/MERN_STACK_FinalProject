
import AuthPageShell from "@/features/auth/components/AuthPageShell";
import LoginForm from "@/features/auth/components/LoginForm";

// export const instant = false;

export default function LoginPage() {
  return (
    <AuthPageShell
      title="Welcome Back"
      description="Sign in to continue your interview preparation journey."
    >
      <LoginForm />
    </AuthPageShell>
  );
}
