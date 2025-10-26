import { describe, expect, it } from "vitest";
import type { Message } from "ai";

import {
  areMessagesEqual,
  buildConversationWithMessages,
  deriveTitleFromMessages,
  sortConversationsByUpdatedAt
} from "@/hooks/use-conversations";
import type { Conversation } from "@/types/conversation";
import { DEFAULT_CONVERSATION_TITLE } from "@/types/conversation";

const baseTimestamp = new Date("2024-01-01T00:00:00.000Z").toISOString();

function makeConversation(
  id: string,
  overrides: Partial<Conversation> = {}
): Conversation {
  return {
    id,
    title: DEFAULT_CONVERSATION_TITLE,
    createdAt: baseTimestamp,
    updatedAt: baseTimestamp,
    messages: [],
    ...overrides
  };
}

describe("conversation helpers", () => {
  it("derives a title from the first user message", () => {
    const messages: Message[] = [
      { id: "m-1", role: "user", content: "Summarise the latest product launch" },
      { id: "m-2", role: "assistant", content: "Sure, here is a summary." }
    ];

    expect(deriveTitleFromMessages(messages)).toBe("Summarise the latest product launch");
  });

  it("falls back to the assistant message when no user message is present", () => {
    const messages: Message[] = [{ id: "m-1", role: "assistant", content: "Hello there!" }];

    expect(deriveTitleFromMessages(messages)).toBe("Hello there!");
  });

  it("truncates lengthy auto generated titles", () => {
    const content = "This is a very long prompt that should be trimmed to a reasonable length for display";
    const messages: Message[] = [{ id: "m-1", role: "user", content }];

    const title = deriveTitleFromMessages(messages);

    expect(title).toMatch(/\.\.\.$/);
    expect(title && title.length).toBeLessThanOrEqual(60);
  });

  it("updates the conversation title the first time messages are added", () => {
    const conversation = makeConversation("conv-1");
    const messages: Message[] = [{ id: "m-1", role: "user", content: "Give me travel tips for Tokyo" }];
    const timestamp = new Date("2024-02-10T00:00:00.000Z").toISOString();

    const updated = buildConversationWithMessages(conversation, messages, timestamp);

    expect(updated).not.toBeNull();
    expect(updated?.title).toBe("Give me travel tips for Tokyo");
    expect(updated?.messages).toHaveLength(1);
    expect(updated?.updatedAt).toBe(timestamp);
  });

  it("preserves a custom title when messages change", () => {
    const conversation = makeConversation("conv-2", { title: "Custom topic" });
    const messages: Message[] = [{ id: "m-1", role: "assistant", content: "Response" }];

    const updated = buildConversationWithMessages(conversation, messages);

    expect(updated).not.toBeNull();
    expect(updated?.title).toBe("Custom topic");
  });

  it("returns null when the messages are unchanged", () => {
    const messages: Message[] = [{ id: "m-1", role: "user", content: "Hi" }];
    const conversation = makeConversation("conv-3", { messages });

    expect(buildConversationWithMessages(conversation, messages)).toBeNull();
  });

  it("compares message arrays for deep equality", () => {
    const a: Message[] = [
      { id: "m-1", role: "user", content: "Hello" },
      { id: "m-2", role: "assistant", content: "Hi" }
    ];

    const b: Message[] = [
      { id: "m-1", role: "user", content: "Hello" },
      { id: "m-2", role: "assistant", content: "Hi" }
    ];

    const c: Message[] = [
      { id: "m-1", role: "user", content: "Changed" },
      { id: "m-2", role: "assistant", content: "Hi" }
    ];

    expect(areMessagesEqual(a, b)).toBe(true);
    expect(areMessagesEqual(a, c)).toBe(false);
  });

  it("sorts conversations by the most recent update", () => {
    const conversations = [
      makeConversation("a", { updatedAt: "2024-01-01T09:00:00.000Z" }),
      makeConversation("b", { updatedAt: "2024-03-01T09:00:00.000Z" }),
      makeConversation("c", { updatedAt: "2024-02-01T09:00:00.000Z" })
    ];

    const sorted = sortConversationsByUpdatedAt(conversations);

    expect(sorted.map((conversation) => conversation.id)).toEqual(["b", "c", "a"]);
  });
});
