"use client";

import MessagesPage from "@/features/messages/components/MessagesPage";
import { useAuth } from "@/hooks/useAuth";

export default function ChatPage() {
  const { user, isAuthenticated, isLoading } = useAuth();

  if (isLoading) {
    return (
      <div className="flex min-h-[60vh] items-center justify-center">
        <p className="text-sm text-muted-foreground">
          Loading your messages...
        </p>
      </div>
    );
  }

  if (!isAuthenticated || !user) {
    return (
      <div className="flex min-h-[60vh] items-center justify-center">
        <p className="text-sm text-muted-foreground">
          Please log in to access your messages.
        </p>
      </div>
    );
  }

  return (
    <MessagesPage
      title="Messages"
      description="Connect and communicate with your recruitment team."
      currentUserId={user._id}
      detailsBasePath="/chat"
    />
  );
}
