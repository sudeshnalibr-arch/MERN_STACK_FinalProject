
"use client";

import { motion } from "framer-motion";

import ConversationList from "@/features/conversations/components/ConversationList";

interface MessagesPageProps {
  title: string;
  description: string;
  currentUserId: string;
  detailsBasePath: string;
}

export default function MessagesPage({
  title,
  description,
  currentUserId,
  detailsBasePath,
}: MessagesPageProps) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      className="space-y-6"
    >
      <div>
        <h1 className="text-2xl font-bold text-foreground">
          {title}
        </h1>

        <p className="mt-1 text-sm text-muted-foreground">
          {description}
        </p>
      </div>

      <div className="grid min-h-[600px] grid-cols-1 overflow-hidden rounded-2xl border border-border bg-card md:grid-cols-[340px_1fr]">
        <aside className="border-r border-border">
          <div className="border-b border-border p-4">
            <h2 className="font-semibold text-foreground">
              Conversations
            </h2>
          </div>

          <ConversationList
            currentUserId={currentUserId}
            detailsBasePath={detailsBasePath}
          />
        </aside>

        <section className="hidden items-center justify-center p-8 text-center text-muted-foreground md:flex">
          <div className="max-w-sm space-y-2">
            <p className="text-lg font-semibold text-foreground">
              Your messages
            </p>
            <p className="text-sm">
              Select a conversation from the left to view messages and continue chatting.
            </p>
          </div>
        </section>
      </div>
    </motion.div>
  );
}
