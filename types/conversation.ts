import type { Message } from "ai";

export type Conversation = {
  id: string;
  title: string;
  createdAt: string;
  updatedAt: string;
  messages: Message[];
};

export const DEFAULT_CONVERSATION_TITLE = "New conversation";
