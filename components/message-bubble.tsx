"use client";

import type { Message } from "ai";
import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";
import rehypePrism from "rehype-prism-plus";
import { cn } from "@/lib/utils";

export type MessageBubbleProps = {
  message: Message;
  timestamp?: Date;
};

export function MessageBubble({ message, timestamp }: MessageBubbleProps) {
  const isAssistant = message.role === "assistant";

  return (
    <div
      className={cn(
        "flex w-full flex-col gap-2",
        isAssistant ? "items-start" : "items-end"
      )}
    >
      <span className="text-xs uppercase tracking-wide text-slate-400">
        {isAssistant ? "Assistant" : "You"}
      </span>
      <div
        className={cn(
          "relative w-full max-w-2xl overflow-hidden rounded-2xl border border-border/60 p-4 shadow-card transition-colors",
          isAssistant
            ? "bg-slate-900/70 text-slate-100 backdrop-blur"
            : "bg-accent/10 text-slate-100"
        )}
      >
        <ReactMarkdown
          className="markdown-body"
          rehypePlugins={[rehypePrism]}
          remarkPlugins={[remarkGfm]}
        >
          {message.content}
        </ReactMarkdown>
      </div>
      {timestamp ? (
        <time className="text-xs text-slate-500">
          {timestamp.toLocaleTimeString([], {
            hour: "2-digit",
            minute: "2-digit"
          })}
        </time>
      ) : null}
    </div>
  );
}
