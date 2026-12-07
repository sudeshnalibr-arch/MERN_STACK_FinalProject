
"use client";

import UserProfile from "@/features/users/components/UserProfile";
import CandidateProfile from "@/features/candidates/components/CandidateProfile";
import useCurrentUser from "@/features/auth/hooks/useCurrentUser";

export default function ProfilePage() {
  const { data: user, isLoading, isError } = useCurrentUser();

  if (isLoading) {
    return <p className="p-6 text-sm text-muted-foreground">Loading profile...</p>;
  }

  if (isError || !user) {
    return <p className="p-6 text-sm text-red-500">Unable to load your profile.</p>;
  }

  return (
    <div className="space-y-8 p-4 sm:p-6">
      {/* Account information */}
      <UserProfile userId={user._id} />

      {/* Professional candidate information */}
      <CandidateProfile />
    </div>
  );
}
