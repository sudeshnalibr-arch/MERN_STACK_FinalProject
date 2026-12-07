"use client";

import MessagesPage from "@/features/messages/components/MessagesPage";
import useCurrentUser from "@/features/auth/hooks/useCurrentUser";

export default function InterviewerMessagesPage() {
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
      description="Connect with recruiters and candidates to coordinate interviews and share updates."
      currentUserId={user._id}
      detailsBasePath="/interviewer/messages"
    />
  );
}