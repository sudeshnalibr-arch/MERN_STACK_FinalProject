
import AuthPageShell from "@/features/auth/components/AuthPageShell";
import ResetPasswordForm from "@/features/auth/components/ResetPasswordForm";

interface ResetPasswordPageProps {
  searchParams: Promise<{
    token?: string;
  }>;
}

export default async function ResetPasswordPage({
  searchParams,
}: ResetPasswordPageProps) {
  const { token } = await searchParams;

  return (
    <AuthPageShell
      title="Reset Your Password"
      description="Create a new password for your TalentAI account."
    >
      {token ? (
        <ResetPasswordForm token={token} />
      ) : (
        <div className="rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700 dark:border-red-900/60 dark:bg-red-950/30 dark:text-red-300">
          The password reset link is missing its token. Please request a new
          password reset link.
        </div>
      )}
    </AuthPageShell>
  );
}
