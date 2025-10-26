"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import type { Message } from "ai";
import { AlertCircle } from "lucide-react";
import { useChat } from "ai/react";

import { Sidebar } from "@/components/sidebar";
import { ChatHeader } from "@/components/chat-header";
import { MessageList } from "@/components/message-list";
import { ChatInput } from "@/components/chat-input";
import { useConversations, areMessagesEqual } from "@/hooks/use-conversations";
import { DEFAULT_CONVERSATION_TITLE } from "@/types/conversation";

export default function Home() {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [timestamps, setTimestamps] = useState<Record<string, Date | undefined>>({});
  const scrollRef = useRef<HTMLDivElement>(null);
  const hydratingRef = useRef(false);
  const previousMessagesRef = useRef<Message[]>([]);
  const activeMessagesRef = useRef<Message[]>([]);

  const {
    conversations,
    activeConversation,
    activeConversationId,
    isReady: conversationsReady,
    createConversation,
    selectConversation,
    renameConversation,
    deleteConversation,
    setConversationMessages
  } = useConversations();

  const {
    messages,
    input,
    handleInputChange,
    handleSubmit,
    stop,
    isLoading,
    error,
    setMessages,
    setInput
  } = useChat({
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

  useEffect(() => {
    activeMessagesRef.current = activeConversation?.messages ?? [];
  }, [activeConversation?.messages]);

  useEffect(() => {
    if (!conversationsReady) {
      return;
    }

    if (!activeConversationId) {
      createConversation();
      return;
    }

    const messagesToLoad = activeMessagesRef.current;

    hydratingRef.current = true;
    previousMessagesRef.current = messagesToLoad;
    setMessages(messagesToLoad);
    setInput("");
    setTimestamps(() => {
      const next: Record<string, Date | undefined> = {};
      for (const message of messagesToLoad) {
        next[message.id] = new Date();
      }
      return next;
    });

    const timeout = window.setTimeout(() => {
      hydratingRef.current = false;
    }, 0);

    return () => {
      window.clearTimeout(timeout);
    };
  }, [activeConversationId, conversationsReady, createConversation, setMessages, setInput]);

  useEffect(() => {
    if (!conversationsReady || !activeConversationId) {
      previousMessagesRef.current = messages;
      return;
    }

    if (hydratingRef.current) {
      previousMessagesRef.current = messages;
      return;
    }

    if (areMessagesEqual(previousMessagesRef.current, messages)) {
      previousMessagesRef.current = messages;
      return;
    }

    setConversationMessages(activeConversationId, messages);
    previousMessagesRef.current = messages;
  }, [messages, conversationsReady, activeConversationId, setConversationMessages]);

  const handleCreateConversation = useCallback(() => {
    createConversation();
    setSidebarOpen(false);
  }, [createConversation]);

  const handleSelectConversation = useCallback(
    (id: string) => {
      selectConversation(id);
      setSidebarOpen(false);
    },
    [selectConversation]
  );

  const handleRenameConversation = useCallback(
    (id: string, title: string) => {
      renameConversation(id, title);
    },
    [renameConversation]
  );

  const handleDeleteConversation = useCallback(
    (id: string) => {
      deleteConversation(id);
    },
    [deleteConversation]
  );

  const hasError = Boolean(error);
  const activeTitle = activeConversation?.title ?? DEFAULT_CONVERSATION_TITLE;

  return (
    <div className="flex min-h-screen w-full overflow-hidden bg-slate-950/95">
      <Sidebar
        isOpen={sidebarOpen}
        onClose={() => setSidebarOpen(false)}
        conversations={conversations}
        activeConversationId={activeConversationId}
        onSelectConversation={handleSelectConversation}
        onCreateConversation={handleCreateConversation}
        onRenameConversation={handleRenameConversation}
        onDeleteConversation={handleDeleteConversation}
      />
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
          title={activeTitle}
          onNewConversation={handleCreateConversation}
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
