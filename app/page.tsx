import { MessageSquare, Plus, Send, Sparkles } from "lucide-react";
import { cn } from "@/lib/utils";

const conversations = [
  {
    id: "welcome",
    title: "Welcome",
    preview: "Let’s build something great together",
    isActive: true,
  },
  {
    id: "ideas",
    title: "Brainstorm",
    preview: "Ideate on features, flows, or prompts",
    isActive: false,
  },
  {
    id: "support",
    title: "Support",
    preview: "Answer customer questions at scale",
    isActive: false,
  },
] as const;

export default function HomePage() {
  return (
    <div className="flex min-h-screen flex-col bg-background text-foreground md:flex-row">
      <aside className="hidden w-full max-w-xs border-r border-border bg-muted/30 md:flex md:flex-col">
        <div className="flex items-center justify-between border-b border-border px-5 py-4">
          <div className="flex items-center gap-2 text-sm font-semibold uppercase tracking-wide text-muted-foreground">
            <MessageSquare className="h-4 w-4" />
            Conversations
          </div>
          <button
            type="button"
            className="inline-flex items-center gap-1 rounded-md border border-border bg-background px-2 py-1 text-xs font-medium transition hover:bg-muted"
          >
            <Plus className="h-3.5 w-3.5" />
            New
          </button>
        </div>

        <nav className="flex flex-1 flex-col gap-1 overflow-y-auto px-3 py-4">
          {conversations.map((conversation) => (
            <button
              key={conversation.id}
              type="button"
              className={cn(
                "flex flex-col gap-1 rounded-lg border border-transparent px-3 py-2 text-left text-sm transition",
                "hover:border-border hover:bg-background/70",
                conversation.isActive && "border-border bg-background shadow-sm",
              )}
            >
              <span className="font-medium text-foreground">{conversation.title}</span>
              <span className="text-xs text-muted-foreground">{conversation.preview}</span>
            </button>
          ))}
        </nav>

        <div className="space-y-2 border-t border-border px-4 py-4 text-xs text-muted-foreground">
          <p className="font-medium text-foreground">Setup checklist</p>
          <ul className="space-y-1 text-muted-foreground">
            <li>1. Configure your environment variables.</li>
            <li>2. Connect a model provider via the Vercel AI SDK.</li>
            <li>3. Stream responses into this chat surface.</li>
          </ul>
        </div>
      </aside>

      <main className="flex flex-1 flex-col">
        <header className="flex flex-col gap-2 border-b border-border bg-background/95 px-6 py-6 backdrop-blur supports-[backdrop-filter]:bg-background/75 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h1 className="text-lg font-semibold">AI Assistant</h1>
            <p className="text-sm text-muted-foreground">
              This is a placeholder conversation layout for your future chat experience.
            </p>
          </div>
          <div className="flex items-center gap-3">
            <button
              type="button"
              className="inline-flex items-center gap-2 rounded-md border border-border bg-background px-3 py-2 text-sm font-medium transition hover:bg-muted"
            >
              <Sparkles className="h-4 w-4" />
              Configure providers
            </button>
          </div>
        </header>

        <section className="flex flex-1 flex-col gap-6 overflow-hidden p-6">
          <div className="flex flex-1 flex-col items-center justify-center gap-4 rounded-xl border border-dashed border-muted-foreground/60 bg-muted/30 px-6 py-10 text-center">
            <div className="flex items-center gap-2 text-muted-foreground">
              <MessageSquare className="h-4 w-4" />
              <span className="text-sm font-medium">Your chat history will appear here.</span>
            </div>
            <p className="max-w-xl text-sm text-muted-foreground">
              Wire up the Vercel AI SDK to stream model responses, maintain conversation state, and deliver delightful chat experiences.
            </p>
          </div>

          <form className="flex items-center gap-3 rounded-full border border-input bg-background px-4 py-3 shadow-sm">
            <input
              className="flex-1 bg-transparent text-sm outline-none placeholder:text-muted-foreground"
              name="message"
              placeholder="Ask the assistant anything..."
              autoComplete="off"
              disabled
            />
            <button
              type="button"
              className="inline-flex items-center gap-2 rounded-full bg-primary px-4 py-2 text-sm font-medium text-primary-foreground transition hover:opacity-90"
            >
              <Send className="h-4 w-4" />
              Send
            </button>
          </form>
        </section>
      </main>
    </div>
  );
}
