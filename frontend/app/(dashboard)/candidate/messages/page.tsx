"use client";

import MessagesPage from "@/features/messages/components/MessagesPage";
import useCurrentUser from "@/features/auth/hooks/useCurrentUser";

export default function CandidateMessagesPage() {
  const { data: user, isLoading, isError } = useCurrentUser();

  if (isLoading) {
    return <p className="p-6">Loading messages...</p>;
  }

  if (isError || !user) {
    return <p className="p-6 text-red-500">Unable to load user information.</p>;
  }

  return (
    <MessagesPage
      title="Messages"
      description="Stay connected with recruiters and interviewers throughout your application journey."
      currentUserId={user._id}
      detailsBasePath="/candidate/messages"
    />
  );
}