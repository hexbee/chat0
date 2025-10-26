"use client";

import { useRef } from "react";
import type { ChangeEventHandler, FormEventHandler } from "react";
import { Send, Square } from "lucide-react";
import { cn } from "@/lib/utils";

export type ChatInputProps = {
  value: string;
  onChange: ChangeEventHandler<HTMLTextAreaElement>;
  onSubmit: FormEventHandler<HTMLFormElement>;
  onStop?: () => void;
  isStreaming: boolean;
};

export function ChatInput({ value, onChange, onSubmit, onStop, isStreaming }: ChatInputProps) {
  const formRef = useRef<HTMLFormElement>(null);
  const isDisabled = !value.trim() || isStreaming;

  return (
    <form
      ref={formRef}
      className="relative rounded-3xl border border-border/60 bg-slate-900/60 p-4 shadow-card backdrop-blur"
      onSubmit={onSubmit}
    >
      <textarea
        value={value}
        name="message"
        rows={1}
        onChange={onChange}
        onKeyDown={(event) => {
          if (event.key === "Enter" && !event.shiftKey) {
            event.preventDefault();
            if (!value.trim() || isStreaming) return;
            formRef.current?.requestSubmit();
          }
        }}
        placeholder="Ask anything..."
        className="min-h-[60px] w-full resize-none bg-transparent text-base text-slate-100 placeholder:text-slate-500 focus-visible:outline-none"
      />
      <div className="mt-3 flex flex-wrap items-center justify-between gap-2 text-xs text-slate-400">
        <p>Shift + Enter for a new line</p>
        <div className="flex items-center gap-2">
          {isStreaming && onStop ? (
            <button
              type="button"
              onClick={onStop}
              className="flex items-center gap-1 rounded-full border border-red-500/40 px-3 py-1 text-red-300 transition hover:bg-red-500/10"
            >
              <Square className="h-4 w-4" /> Stop
            </button>
          ) : null}
          <button
            type="submit"
            disabled={isDisabled}
            className={cn(
              "flex items-center gap-1 rounded-full bg-accent px-4 py-2 text-sm font-semibold text-slate-950 transition hover:bg-sky-400",
              isDisabled && "cursor-not-allowed opacity-50 hover:bg-accent"
            )}
          >
            <Send className="h-4 w-4" />
            Send
          </button>
        </div>
      </div>
    </form>
  );
}
