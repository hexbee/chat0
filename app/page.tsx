"use client";

import { useEffect, useRef, useState } from "react";
import { AlertCircle } from "lucide-react";
import { useChat } from "ai/react";

import { Sidebar } from "@/components/sidebar";
import { ChatHeader } from "@/components/chat-header";
import { MessageList } from "@/components/message-list";
import { ChatInput } from "@/components/chat-input";

export default function Home() {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [timestamps, setTimestamps] = useState<Record<string, Date | undefined>>({});
  const scrollRef = useRef<HTMLDivElement>(null);

  const { messages, input, handleInputChange, handleSubmit, stop, isLoading, error } = useChat({
    api: "/api/chat"
  });

  useEffect(() => {
    setTimestamps((prev) => {
      const next: Record<string, Date | undefined> = { ...prev };
      let changed = false;

      for (const message of messages) {
        if (!next[message.id]) {
          next[message.id] = new Date();
          changed = true;
        }
      }

      return changed ? next : prev;
    });
  }, [messages]);

  useEffect(() => {
    scrollRef.current?.scrollTo({
      top: scrollRef.current.scrollHeight,
      behavior: "smooth"
    });
  }, [messages, isLoading]);

  const hasError = Boolean(error);

  return (
    <div className="flex min-h-screen w-full overflow-hidden bg-slate-950/95">
      <Sidebar isOpen={sidebarOpen} onClose={() => setSidebarOpen(false)} />
      {sidebarOpen ? (
        <div
          role="presentation"
          className="fixed inset-0 z-30 bg-slate-950/60 backdrop-blur-sm lg:hidden"
          onClick={() => setSidebarOpen(false)}
        />
      ) : null}
      <main className="flex flex-1 flex-col">
        <ChatHeader
          onToggleSidebar={() => setSidebarOpen((open) => !open)}
          sidebarOpen={sidebarOpen}
        />
        <div className="flex flex-1 flex-col gap-4 p-4 lg:p-8">
          {hasError ? (
            <div className="flex items-center gap-2 rounded-2xl border border-red-500/30 bg-red-500/10 px-4 py-3 text-sm text-red-200">
              <AlertCircle className="h-4 w-4" />
              {error?.message ?? "Something went wrong. Please try again."}
            </div>
          ) : null}
          <div className="flex h-full flex-col overflow-hidden rounded-3xl border border-border/60 bg-slate-900/40 shadow-card backdrop-blur">
            <div
              ref={scrollRef}
              className="flex-1 space-y-6 overflow-y-auto px-4 py-6 sm:px-8"
            >
              <MessageList
                messages={messages}
                timestamps={timestamps}
                isLoading={isLoading}
              />
            </div>
            <div className="border-t border-border/60 bg-slate-900/40 p-4 sm:p-6">
              <ChatInput
                value={input}
                onChange={handleInputChange}
                onSubmit={handleSubmit}
                onStop={isLoading ? stop : undefined}
                isStreaming={isLoading}
              />
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}
