"use client";

import { useEffect, useRef, useState } from "react";
import { X, Plus, Settings2, Pencil, Trash2 } from "lucide-react";

import type { Conversation } from "@/types/conversation";
import { cn } from "@/lib/utils";

export type SidebarProps = {
  isOpen: boolean;
  onClose: () => void;
  conversations: Conversation[];
  activeConversationId: string | null;
  onSelectConversation: (conversationId: string) => void;
  onCreateConversation: () => void;
  onRenameConversation: (conversationId: string, title: string) => void;
  onDeleteConversation: (conversationId: string) => void;
};

function formatUpdatedAt(value: string): string {
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) {
    return "just now";
  }

  const diff = Date.now() - date.getTime();
  if (diff <= 0) {
    return "just now";
  }

  const minutes = Math.round(diff / 60000);
  if (minutes < 1) {
    return "just now";
  }
  if (minutes < 60) {
    return `${minutes} min${minutes === 1 ? "" : "s"} ago`;
  }

  const hours = Math.round(minutes / 60);
  if (hours < 24) {
    return `${hours} hr${hours === 1 ? "" : "s"} ago`;
  }

  const days = Math.round(hours / 24);
  if (days < 7) {
    return `${days} day${days === 1 ? "" : "s"} ago`;
  }

  const weeks = Math.round(days / 7);
  if (weeks < 5) {
    return `${weeks} wk${weeks === 1 ? "" : "s"} ago`;
  }

  const months = Math.round(days / 30);
  if (months < 12) {
    return `${months} mo${months === 1 ? "" : "s"} ago`;
  }

  const years = Math.round(days / 365);
  return `${years} yr${years === 1 ? "" : "s"} ago`;
}

export function Sidebar({
  isOpen,
  onClose,
  conversations,
  activeConversationId,
  onSelectConversation,
  onCreateConversation,
  onRenameConversation,
  onDeleteConversation
}: SidebarProps) {
  const [editingId, setEditingId] = useState<string | null>(null);
  const [draftTitle, setDraftTitle] = useState("");
  const inputRef = useRef<HTMLInputElement | null>(null);
  const skipBlurCommitRef = useRef(false);

  useEffect(() => {
    if (editingId) {
      inputRef.current?.focus();
      inputRef.current?.select();
    }
  }, [editingId]);

  const startEditing = (conversation: Conversation) => {
    skipBlurCommitRef.current = false;
    setEditingId(conversation.id);
    setDraftTitle(conversation.title);
  };

  const commitEditing = () => {
    if (!editingId) {
      return;
    }

    skipBlurCommitRef.current = false;
    onRenameConversation(editingId, draftTitle);
    setEditingId(null);
    setDraftTitle("");
  };

  const cancelEditing = () => {
    skipBlurCommitRef.current = true;
    setEditingId(null);
    setDraftTitle("");
  };

  const handleDelete = (conversation: Conversation) => {
    const confirmed = window.confirm(
      `Delete conversation "${conversation.title}"? This action cannot be undone.`
    );

    if (confirmed) {
      onDeleteConversation(conversation.id);
      if (editingId === conversation.id) {
        cancelEditing();
      }
    }
  };

  return (
    <aside
      className={cn(
        "fixed inset-y-0 left-0 z-40 w-72 transform border-r border-border/40 bg-sidebar/90 p-6 text-slate-200 shadow-2xl backdrop-blur transition-transform duration-300 lg:static lg:z-auto lg:block lg:translate-x-0",
        isOpen ? "translate-x-0" : "-translate-x-full lg:translate-x-0"
      )}
    >
      <div className="mb-6 flex items-center justify-between">
        <h2 className="text-lg font-semibold text-slate-100">Conversations</h2>
        <button
          type="button"
          onClick={onClose}
          className="rounded-full border border-border/70 p-1 text-slate-300 transition hover:bg-slate-800/60 lg:hidden"
          aria-label="Close sidebar"
        >
          <X className="h-4 w-4" />
        </button>
      </div>
      <button
        type="button"
        className="flex w-full items-center justify-center gap-2 rounded-2xl border border-dashed border-accent/40 bg-slate-900/40 px-4 py-3 text-sm font-semibold text-accent transition hover:border-accent hover:bg-slate-900/60"
        onClick={onCreateConversation}
      >
        <Plus className="h-4 w-4" />
        New conversation
      </button>
      <div className="mt-6 space-y-2">
        {conversations.length === 0 ? (
          <div className="rounded-2xl border border-border/50 bg-slate-900/40 px-4 py-6 text-sm text-slate-400">
            Conversations you start will appear here.
          </div>
        ) : null}
        {conversations.map((conversation) => {
          const isActive = conversation.id === activeConversationId;
          const isEditing = editingId === conversation.id;

          return (
            <div
              key={conversation.id}
              className={cn(
                "group rounded-2xl border px-4 py-3 transition",
                isActive
                  ? "border-accent/50 bg-slate-900/60"
                  : "border-transparent bg-transparent hover:border-border/50 hover:bg-slate-900/40"
              )}
            >
              <div className="flex items-start gap-3">
                <div className="flex-1">
                  {isEditing ? (
                    <input
                      ref={inputRef}
                      value={draftTitle}
                      onChange={(event) => setDraftTitle(event.target.value)}
                      onBlur={() => {
                        if (skipBlurCommitRef.current) {
                          skipBlurCommitRef.current = false;
                          return;
                        }

                        commitEditing();
                      }}
                      onKeyDown={(event) => {
                        if (event.key === "Enter") {
                          event.preventDefault();
                          commitEditing();
                        } else if (event.key === "Escape") {
                          event.preventDefault();
                          cancelEditing();
                        }
                      }}
                      className="w-full rounded-xl border border-border/40 bg-slate-900/70 px-3 py-2 text-sm font-medium text-slate-100 outline-none ring-2 ring-transparent focus:border-accent/60 focus:ring-accent/40"
                      placeholder="Conversation title"
                      aria-label="Conversation title"
                    />
                  ) : (
                    <button
                      type="button"
                      onClick={() => onSelectConversation(conversation.id)}
                      className="flex w-full flex-col text-left"
                    >
                      <span className="truncate text-sm font-semibold text-slate-100">
                        {conversation.title}
                      </span>
                      <span className="mt-1 text-xs text-slate-500">
                        Updated {formatUpdatedAt(conversation.updatedAt)}
                      </span>
                    </button>
                  )}
                </div>
                {!isEditing ? (
                  <div className="flex shrink-0 items-center gap-1 text-slate-500 opacity-0 transition group-hover:opacity-100 group-focus-within:opacity-100">
                    <button
                      type="button"
                      onClick={(event) => {
                        event.stopPropagation();
                        startEditing(conversation);
                      }}
                      className="rounded-full p-2 transition hover:bg-slate-800/80 hover:text-slate-200"
                      aria-label="Rename conversation"
                    >
                      <Pencil className="h-4 w-4" />
                    </button>
                    <button
                      type="button"
                      onClick={(event) => {
                        event.stopPropagation();
                        handleDelete(conversation);
                      }}
                      className="rounded-full p-2 transition hover:bg-red-500/20 hover:text-red-200"
                      aria-label="Delete conversation"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                ) : null}
              </div>
            </div>
          );
        })}
      </div>
      <div className="mt-8 space-y-4 text-sm text-slate-400">
        <div>
          <div className="text-xs uppercase tracking-widest text-slate-500">Quick tips</div>
          <ul className="mt-2 space-y-1">
            <li>• Connect your API key in <code>.env.local</code>.</li>
            <li>• Ask follow-up questions to iterate faster.</li>
            <li>• Use markdown for structured replies.</li>
          </ul>
        </div>
        <div className="rounded-2xl border border-border/60 bg-slate-900/40 p-4">
          <div className="flex items-center gap-2 text-slate-200">
            <Settings2 className="h-4 w-4" />
            <span className="text-sm font-semibold">Setup</span>
          </div>
          <p className="mt-2 text-xs leading-5 text-slate-400">
            Create a <code>.env.local</code> file and define <code>OPENAI_API_KEY</code> (or
            your provider) to enable live completions. Restart the dev server
            afterwards.
          </p>
        </div>
      </div>
    </aside>
  );
}
