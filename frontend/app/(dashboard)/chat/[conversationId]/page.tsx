"use client";

import Link from "next/link";
import { useParams } from "next/navigation";
import { ArrowLeft } from "lucide-react";
import { useAuth } from "@/hooks/useAuth";
import ConversationWindow from "@/features/conversations/components/ConversationWindow";

export default function ConversationPage() {
  const params = useParams<{ conversationId: string }>();
  const conversationId = params.conversationId;

  const { user, isAuthenticated, isLoading } = useAuth();

  if (isLoading) {
    return <div className="p-6">Loading...</div>;
  }

  if (!isAuthenticated || !user) {
    return <div className="p-6">Please log in to view messages.</div>;
  }

  return (
    <div className="space-y-5">
      <Link
        href="/chat"
        className="inline-flex items-center gap-2 text-sm text-muted-foreground hover:text-foreground"
      >
        <ArrowLeft size={18} />
        Back to Messages
      </Link>

      <ConversationWindow
        conversationId={conversationId}
        currentUserId={user._id}
      />
    </div>
  );
}