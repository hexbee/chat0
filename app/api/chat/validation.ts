import { z } from 'zod';

export const DEFAULT_MODEL = 'gpt-5-mini';

export const MODEL_ALLOWLIST = [
  DEFAULT_MODEL,
  'gpt-4.1-mini',
  'gpt-4o',
  'gpt-4o-mini',
];

const messageContentSchema = z.union([
  z.string().min(1, 'Message content cannot be empty'),
  z
    .array(
      z.object({
        type: z.literal('text'),
        text: z.string().min(1, 'Message part text cannot be empty'),
      }),
    )
    .nonempty('Message content array cannot be empty'),
]);

export const ChatMessageSchema = z.object({
  role: z.enum(['system', 'user', 'assistant', 'tool'], {
    required_error: 'Message role is required',
    invalid_type_error: 'Message role must be valid',
  }),
  content: messageContentSchema,
});

export const ChatRequestSchema = z.object({
  messages: z
    .array(ChatMessageSchema)
    .min(1, 'At least one message is required for the chat request'),
  model: z.string().trim().optional(),
  apiKey: z.string().trim().min(1, 'API key cannot be empty').optional(),
  baseUrl: z.string().trim().url('Base URL must be a valid URL').optional(),
});

export type ChatRequestPayload = z.infer<typeof ChatRequestSchema>;

export function resolveModel(model?: string | null): string {
  if (!model) {
    return DEFAULT_MODEL;
  }

  const normalized = model.trim();
  if (!normalized) {
    return DEFAULT_MODEL;
  }

  if (!MODEL_ALLOWLIST.includes(normalized)) {
    throw new Error('Requested model is not permitted');
  }

  return normalized;
}
