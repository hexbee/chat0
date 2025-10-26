"use client";

import { Menu, Bot, Sparkles, Plus } from "lucide-react";

export type ChatHeaderProps = {
  onToggleSidebar: () => void;
  sidebarOpen: boolean;
  title: string;
  onNewConversation: () => void;
};

export function ChatHeader({ onToggleSidebar, sidebarOpen, title, onNewConversation }: ChatHeaderProps) {
  return (
    <header className="flex items-center justify-between border-b border-border/60 bg-slate-900/40 px-4 py-3 backdrop-blur">
      <div className="flex items-center gap-3">
        <button
          type="button"
          onClick={onToggleSidebar}
          className="inline-flex h-10 w-10 items-center justify-center rounded-full border border-border/60 bg-slate-900/80 text-slate-200 transition hover:bg-slate-800/80 lg:hidden"
          aria-label="Toggle sidebar"
          aria-expanded={sidebarOpen}
        >
          <Menu className="h-5 w-5" />
        </button>
        <div className="flex items-center gap-2">
          <div className="flex h-10 w-10 items-center justify-center rounded-full bg-accent/20 text-accent">
            <Bot className="h-5 w-5" />
          </div>
          <div>
            <h1 className="text-lg font-semibold text-slate-100">Chat Companion</h1>
            <p className="flex items-center gap-1 text-xs text-slate-400">
              Powered by Vercel AI SDK
              <Sparkles className="h-3 w-3 text-accent" />
            </p>
            <p className="mt-2 max-w-xs truncate text-sm font-medium text-slate-200 sm:max-w-sm">
              {title}
            </p>
          </div>
        </div>
      </div>
      <button
        type="button"
        onClick={onNewConversation}
        className="inline-flex items-center gap-2 rounded-full border border-accent/50 bg-accent/10 px-4 py-2 text-sm font-semibold text-accent transition hover:bg-accent/20"
      >
        <Plus className="h-4 w-4" />
        <span className="hidden sm:inline">New chat</span>
      </button>
    </header>
  );
}
