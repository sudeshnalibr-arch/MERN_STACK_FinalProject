
import AuthPageShell from "@/features/auth/components/AuthPageShell";
import RegisterForm from "@/features/auth/components/RegisterForm";

export default function RegisterPage() {
  return (
    <AuthPageShell
      title="Create Your Account"
      description="Join TalentAI and take the next step in your career."
    >
      <RegisterForm />
    </AuthPageShell>
  );
}
