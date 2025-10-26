"use client";

import type { Message } from "ai";
import { AnimatePresence, motion } from "framer-motion";
import { MessageBubble } from "@/components/message-bubble";
import { LoadingIndicator } from "@/components/loading-indicator";

export type MessageListProps = {
  messages: Message[];
  timestamps: Record<string, Date | undefined>;
  isLoading: boolean;
};

export function MessageList({ messages, timestamps, isLoading }: MessageListProps) {
  if (!messages.length) {
    return (
      <div className="flex h-full flex-1 flex-col items-center justify-center text-center text-slate-400">
        <h2 className="mb-2 text-2xl font-semibold text-slate-200">
          Start a conversation
        </h2>
        <p className="max-w-xl text-sm text-slate-400">
          Ask anything and watch responses arrive in real-time. Configure your API
          key in the environment to connect a real provider.
        </p>
      </div>
    );
  }

  return (
    <div className="flex flex-1 flex-col gap-6">
      <AnimatePresence initial={false}>
        {messages.map((message) => (
          <motion.div
            key={message.id}
            layout
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            transition={{ duration: 0.18 }}
          >
            <MessageBubble message={message} timestamp={timestamps[message.id]} />
          </motion.div>
        ))}
      </AnimatePresence>
      {isLoading ? (
        <div className="flex justify-start">
          <LoadingIndicator />
        </div>
      ) : null}
    </div>
  );
}
