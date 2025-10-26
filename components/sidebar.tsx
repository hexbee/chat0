"use client";

import { X, Plus, Settings2 } from "lucide-react";
import { cn } from "@/lib/utils";

export type SidebarProps = {
  isOpen: boolean;
  onClose: () => void;
};

export function Sidebar({ isOpen, onClose }: SidebarProps) {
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
      >
        <Plus className="h-4 w-4" />
        New conversation
      </button>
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
