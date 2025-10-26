"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import type { Message } from "ai";

import type { Conversation } from "@/types/conversation";
import { DEFAULT_CONVERSATION_TITLE } from "@/types/conversation";

const STORAGE_VERSION = 1;
const STORAGE_KEY = `chat-companion:conversations:v${STORAGE_VERSION}`;

export type ConversationState = {
  conversations: Conversation[];
  activeConversationId: string | null;
};

type ConversationStore = ConversationState & { version: number };

const EMPTY_STATE: ConversationState = {
  conversations: [],
  activeConversationId: null
};

let inMemoryStore: ConversationStore = {
  ...EMPTY_STATE,
  version: STORAGE_VERSION
};

let storageAccessible: boolean | null = null;

function generateId(): string {
  if (typeof crypto !== "undefined" && typeof crypto.randomUUID === "function") {
    return crypto.randomUUID();
  }

  return `conv_${Math.random().toString(16).slice(2)}_${Date.now()}`;
}

function isStorageAccessible(): boolean {
  if (storageAccessible !== null) {
    return storageAccessible;
  }

  if (typeof window === "undefined" || typeof window.localStorage === "undefined") {
    storageAccessible = false;
    return storageAccessible;
  }

  try {
    const testKey = `${STORAGE_KEY}:test`;
    window.localStorage.setItem(testKey, "1");
    window.localStorage.removeItem(testKey);
    storageAccessible = true;
  } catch {
    storageAccessible = false;
  }

  return storageAccessible;
}

function cloneMessages(messages: Message[]): Message[] {
  return messages.map((message) => ({ ...message }));
}

function truncateTitle(title: string): string {
  const normalized = title.trim().replace(/\s+/g, " ");

  if (!normalized) {
    return DEFAULT_CONVERSATION_TITLE;
  }

  return normalized.length > 60 ? `${normalized.slice(0, 57)}...` : normalized;
}

export function deriveTitleFromMessages(messages: Message[]): string | null {
  const pickCandidate = (roles: string[]): string | null => {
    for (const message of messages) {
      if (!roles.includes(message.role)) {
        continue;
      }

      if (typeof message.content !== "string") {
        continue;
      }

      const content = message.content.trim();
      if (content.length === 0) {
        continue;
      }

      return truncateTitle(content);
    }

    return null;
  };

  const fromUser = pickCandidate(["user"]);
  if (fromUser) {
    return fromUser;
  }

  const fromAssistant = pickCandidate(["assistant"]);
  if (fromAssistant) {
    return fromAssistant;
  }

  return null;
}

function normalizeMessage(raw: unknown): Message | null {
  if (!raw || typeof raw !== "object") {
    return null;
  }

  const candidate = raw as Partial<Message> & Record<string, unknown>;
  const role = typeof candidate.role === "string" ? candidate.role : null;

  if (!role) {
    return null;
  }

  const content = typeof candidate.content === "string" ? candidate.content : "";
  const id = typeof candidate.id === "string" && candidate.id.length > 0 ? candidate.id : generateId();

  const message: Message = {
    ...candidate,
    id,
    role,
    content
  } as Message;

  return message;
}

function normalizeConversation(raw: unknown): Conversation | null {
  if (!raw || typeof raw !== "object") {
    return null;
  }

  const candidate = raw as Partial<Conversation> & Record<string, unknown>;

  const id = typeof candidate.id === "string" && candidate.id.length > 0 ? candidate.id : generateId();
  const titleCandidate = typeof candidate.title === "string" ? candidate.title : "";
  const title = titleCandidate.trim().length > 0 ? truncateTitle(titleCandidate) : DEFAULT_CONVERSATION_TITLE;

  const createdAtCandidate = typeof candidate.createdAt === "string" ? candidate.createdAt : null;
  const createdAt = createdAtCandidate ?? new Date().toISOString();
  const updatedAtCandidate = typeof candidate.updatedAt === "string" ? candidate.updatedAt : createdAt;

  const messagesInput = Array.isArray(candidate.messages) ? candidate.messages : [];
  const messages = messagesInput
    .map((message) => normalizeMessage(message))
    .filter((message): message is Message => message !== null);

  return {
    id,
    title,
    createdAt,
    updatedAt: updatedAtCandidate,
    messages
  };
}

export function sortConversationsByUpdatedAt(conversations: Conversation[]): Conversation[] {
  return [...conversations].sort((a, b) => {
    const timeA = new Date(a.updatedAt).getTime();
    const timeB = new Date(b.updatedAt).getTime();

    return timeB - timeA;
  });
}

export function areMessagesEqual(a: Message[], b: Message[]): boolean {
  if (a === b) {
    return true;
  }

  if (a.length !== b.length) {
    return false;
  }

  for (let index = 0; index < a.length; index += 1) {
    const messageA = a[index];
    const messageB = b[index];

    if (JSON.stringify(messageA) !== JSON.stringify(messageB)) {
      return false;
    }
  }

  return true;
}

function conversationEquals(a: Conversation, b: Conversation): boolean {
  return (
    a.id === b.id &&
    a.title === b.title &&
    a.createdAt === b.createdAt &&
    a.updatedAt === b.updatedAt &&
    areMessagesEqual(a.messages, b.messages)
  );
}

function statesAreEqual(a: ConversationState, b: ConversationState): boolean {
  if (a.activeConversationId !== b.activeConversationId) {
    return false;
  }

  if (a.conversations.length !== b.conversations.length) {
    return false;
  }

  for (let index = 0; index < a.conversations.length; index += 1) {
    if (!conversationEquals(a.conversations[index], b.conversations[index])) {
      return false;
    }
  }

  return true;
}

export function buildConversationWithMessages(
  conversation: Conversation,
  newMessages: Message[],
  timestamp: string = new Date().toISOString()
): Conversation | null {
  if (areMessagesEqual(conversation.messages, newMessages)) {
    return null;
  }

  let title = conversation.title;

  if (title === DEFAULT_CONVERSATION_TITLE) {
    const autoTitle = deriveTitleFromMessages(newMessages);
    if (autoTitle) {
      title = autoTitle;
    }
  }

  return {
    ...conversation,
    title,
    messages: cloneMessages(newMessages),
    updatedAt: timestamp
  };
}

function sanitizeStore(raw: unknown): ConversationStore {
  if (!raw || typeof raw !== "object") {
    return {
      ...EMPTY_STATE,
      version: STORAGE_VERSION
    };
  }

  const candidate = raw as Partial<ConversationStore> & Record<string, unknown>;

  if (candidate.version !== STORAGE_VERSION) {
    return {
      ...EMPTY_STATE,
      version: STORAGE_VERSION
    };
  }

  const conversationsInput = Array.isArray(candidate.conversations) ? candidate.conversations : [];
  const conversations = sortConversationsByUpdatedAt(
    conversationsInput
      .map((item) => normalizeConversation(item))
      .filter((conversation): conversation is Conversation => conversation !== null)
  );

  const hasActive = conversations.some((conversation) => conversation.id === candidate.activeConversationId);
  const activeConversationId = hasActive ? (candidate.activeConversationId as string) : conversations[0]?.id ?? null;

  return {
    version: STORAGE_VERSION,
    conversations,
    activeConversationId
  };
}

function loadFromStorage(): ConversationState {
  if (typeof window === "undefined") {
    return {
      conversations: [...inMemoryStore.conversations],
      activeConversationId: inMemoryStore.activeConversationId
    };
  }

  if (!isStorageAccessible()) {
    return {
      conversations: [...inMemoryStore.conversations],
      activeConversationId: inMemoryStore.activeConversationId
    };
  }

  const raw = window.localStorage.getItem(STORAGE_KEY);

  if (!raw) {
    return {
      conversations: [...inMemoryStore.conversations],
      activeConversationId: inMemoryStore.activeConversationId
    };
  }

  try {
    const parsed = JSON.parse(raw);
    const store = sanitizeStore(parsed);
    inMemoryStore = store;

    return {
      conversations: [...store.conversations],
      activeConversationId: store.activeConversationId
    };
  } catch {
    return {
      conversations: [...inMemoryStore.conversations],
      activeConversationId: inMemoryStore.activeConversationId
    };
  }
}

function persistState(state: ConversationState): void {
  const store: ConversationStore = {
    version: STORAGE_VERSION,
    conversations: sortConversationsByUpdatedAt(state.conversations),
    activeConversationId: state.activeConversationId
  };

  inMemoryStore = store;

  if (!isStorageAccessible()) {
    return;
  }

  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(store));
  } catch {
    // Ignore persistence errors, continue with in-memory store
  }
}

function createConversationRecord(
  options: Partial<Pick<Conversation, "title" | "messages">> = {}
): Conversation {
  const now = new Date().toISOString();
  const providedTitle = typeof options.title === "string" ? options.title.trim() : "";
  const title = providedTitle.length > 0 ? truncateTitle(providedTitle) : DEFAULT_CONVERSATION_TITLE;
  const messages = Array.isArray(options.messages) ? cloneMessages(options.messages) : [];

  return {
    id: generateId(),
    title,
    createdAt: now,
    updatedAt: now,
    messages
  };
}

export function useConversations() {
  const [state, setState] = useState<ConversationState>(() => {
    const initial = loadFromStorage();

    if (initial.conversations.length === 0) {
      const fresh = createConversationRecord();
      const next: ConversationState = {
        conversations: [fresh],
        activeConversationId: fresh.id
      };

      persistState(next);
      return next;
    }

    const activeConversationId = initial.activeConversationId ?? initial.conversations[0]?.id ?? null;
    const sorted = sortConversationsByUpdatedAt(initial.conversations);
    const next: ConversationState = {
      conversations: sorted,
      activeConversationId
    };

    persistState(next);
    return next;
  });

  const [isReady, setIsReady] = useState(false);

  useEffect(() => {
    setIsReady(true);
  }, []);

  useEffect(() => {
    if (typeof window === "undefined") {
      return;
    }

    const handleStorage = (event: StorageEvent) => {
      if (event.key !== STORAGE_KEY) {
        return;
      }

      const next = loadFromStorage();

      setState((previous) => {
        if (statesAreEqual(previous, next)) {
          return previous;
        }

        const activeConversationId = next.activeConversationId ?? next.conversations[0]?.id ?? null;

        return {
          conversations: sortConversationsByUpdatedAt(next.conversations),
          activeConversationId
        };
      });
    };

    window.addEventListener("storage", handleStorage);

    return () => {
      window.removeEventListener("storage", handleStorage);
    };
  }, []);

  const updateState = useCallback((mutator: (state: ConversationState) => ConversationState) => {
    setState((previous) => {
      const next = mutator(previous);

      if (statesAreEqual(previous, next)) {
        return previous;
      }

      persistState(next);
      return next;
    });
  }, []);

  const createConversation = useCallback(
    (options?: Partial<Pick<Conversation, "title" | "messages">>) => {
      const conversation = createConversationRecord(options);

      updateState((previous) => {
        const conversations = sortConversationsByUpdatedAt([conversation, ...previous.conversations]);

        return {
          conversations,
          activeConversationId: conversation.id
        };
      });

      return conversation.id;
    },
    [updateState]
  );

  const selectConversation = useCallback(
    (id: string) => {
      updateState((previous) => {
        if (!previous.conversations.some((conversation) => conversation.id === id)) {
          return previous;
        }

        if (previous.activeConversationId === id) {
          return previous;
        }

        return {
          ...previous,
          activeConversationId: id
        };
      });
    },
    [updateState]
  );

  const setConversationMessages = useCallback(
    (id: string, newMessages: Message[]) => {
      updateState((previous) => {
        const index = previous.conversations.findIndex((conversation) => conversation.id === id);
        if (index === -1) {
          return previous;
        }

        const current = previous.conversations[index];
        const updated = buildConversationWithMessages(current, newMessages);

        if (!updated) {
          return previous;
        }

        const conversations = [...previous.conversations];
        conversations[index] = updated;

        return {
          conversations: sortConversationsByUpdatedAt(conversations),
          activeConversationId: id
        };
      });
    },
    [updateState]
  );

  const appendMessages = useCallback(
    (id: string, messagesToAppend: Message | Message[]) => {
      const additions = Array.isArray(messagesToAppend) ? messagesToAppend : [messagesToAppend];

      if (additions.length === 0) {
        return;
      }

      updateState((previous) => {
        const index = previous.conversations.findIndex((conversation) => conversation.id === id);
        if (index === -1) {
          return previous;
        }

        const current = previous.conversations[index];
        const combined = [...current.messages, ...additions];
        const updated = buildConversationWithMessages(current, combined);

        if (!updated) {
          return previous;
        }

        const conversations = [...previous.conversations];
        conversations[index] = updated;

        return {
          conversations: sortConversationsByUpdatedAt(conversations),
          activeConversationId: id
        };
      });
    },
    [updateState]
  );

  const renameConversation = useCallback(
    (id: string, title: string) => {
      updateState((previous) => {
        const index = previous.conversations.findIndex((conversation) => conversation.id === id);
        if (index === -1) {
          return previous;
        }

        const current = previous.conversations[index];
        const trimmed = title.trim();
        const nextTitle = trimmed.length > 0 ? truncateTitle(trimmed) : DEFAULT_CONVERSATION_TITLE;

        if (current.title === nextTitle) {
          return previous;
        }

        const conversations = [...previous.conversations];
        conversations[index] = {
          ...current,
          title: nextTitle,
          updatedAt: new Date().toISOString()
        };

        return {
          conversations: sortConversationsByUpdatedAt(conversations),
          activeConversationId: previous.activeConversationId
        };
      });
    },
    [updateState]
  );

  const deleteConversation = useCallback(
    (id: string) => {
      updateState((previous) => {
        if (!previous.conversations.some((conversation) => conversation.id === id)) {
          return previous;
        }

        const remaining = previous.conversations.filter((conversation) => conversation.id !== id);

        if (remaining.length === 0) {
          const fresh = createConversationRecord();
          return {
            conversations: [fresh],
            activeConversationId: fresh.id
          };
        }

        const activeConversationId = previous.activeConversationId === id ? remaining[0].id : previous.activeConversationId;

        return {
          conversations: sortConversationsByUpdatedAt(remaining),
          activeConversationId
        };
      });
    },
    [updateState]
  );

  const { conversations, activeConversationId } = state;

  const activeConversation = useMemo(() => {
    if (!activeConversationId) {
      return null;
    }

    return conversations.find((conversation) => conversation.id === activeConversationId) ?? null;
  }, [conversations, activeConversationId]);

  const loadConversation = useCallback(
    (id: string) => {
      const conversation = conversations.find((item) => item.id === id) ?? null;
      if (conversation) {
        selectConversation(id);
      }

      return conversation;
    },
    [conversations, selectConversation]
  );

  return {
    conversations,
    activeConversation,
    activeConversationId,
    isReady,
    createConversation,
    selectConversation,
    loadConversation,
    renameConversation,
    deleteConversation,
    setConversationMessages,
    appendMessages
  } as const;
}
