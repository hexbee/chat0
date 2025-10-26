import { NextRequest } from 'next/server';
import { streamText } from '@vercel/ai';
import { createOpenAI } from '@vercel/ai/openai';

import {
  ChatRequestSchema,
  type ChatRequestPayload,
  resolveModel,
} from './validation';

const JSON_HEADERS = {
  'content-type': 'application/json',
};

function jsonResponse(
  body: Record<string, unknown>,
  init?: ResponseInit,
): Response {
  return new Response(JSON.stringify(body), {
    ...init,
    headers: {
      ...JSON_HEADERS,
      ...(init?.headers ?? {}),
    },
  });
}

function pickApiKey(payload: ChatRequestPayload): string | undefined {
  const requestKey = payload.apiKey?.trim();
  if (requestKey) {
    return requestKey;
  }

  const envKey = process.env.OPENAI_API_KEY?.trim();
  return envKey && envKey.length > 0 ? envKey : undefined;
}

function pickBaseUrl(payload: ChatRequestPayload): string | undefined {
  const requestBaseUrl = payload.baseUrl?.trim();
  if (requestBaseUrl) {
    return requestBaseUrl;
  }

  const envBaseUrl = process.env.OPENAI_BASE_URL?.trim();
  return envBaseUrl && envBaseUrl.length > 0 ? envBaseUrl : undefined;
}

export async function POST(request: NextRequest): Promise<Response> {
  let rawBody: unknown;
  try {
    rawBody = await request.json();
  } catch (error) {
    return jsonResponse(
      {
        error: 'Invalid JSON body',
      },
      { status: 400 },
    );
  }

  const parsed = ChatRequestSchema.safeParse(rawBody);
  if (!parsed.success) {
    return jsonResponse(
      {
        error: 'Invalid request payload',
        details: parsed.error.flatten(),
      },
      { status: 400 },
    );
  }

  const payload = parsed.data;

  let resolvedModel: string;
  try {
    resolvedModel = resolveModel(payload.model ?? null);
  } catch (error) {
    return jsonResponse(
      {
        error: error instanceof Error ? error.message : 'Invalid model',
      },
      { status: 400 },
    );
  }

  const apiKey = pickApiKey(payload);
  if (!apiKey) {
    return jsonResponse(
      {
        error: 'Missing OpenAI API key',
      },
      { status: 401 },
    );
  }

  const baseUrl = pickBaseUrl(payload);

  const clientConfig: {
    apiKey: string;
    baseURL?: string;
  } = { apiKey };

  if (baseUrl) {
    clientConfig.baseURL = baseUrl;
  }

  const openai = createOpenAI(clientConfig);

  try {
    const stream = await streamText({
      model: openai.chat(resolvedModel),
      messages: payload.messages,
      abortSignal: request.signal,
      onError(error) {
        console.error('Chat streaming failed', {
          message: error instanceof Error ? error.message : String(error),
        });
      },
    });

    return stream.toDataStreamResponse({
      headers: {
        'cache-control': 'no-store',
      },
    });
  } catch (error) {
    const message = error instanceof Error ? error.message : 'Unknown error';
    const status =
      error && typeof error === 'object' && 'status' in error
        ? Number((error as { status?: number }).status) || 502
        : 502;

    console.error('Failed to stream chat completion', { message });

    return jsonResponse(
      {
        error: 'Failed to stream response from model provider',
        message,
      },
      { status },
    );
  }
}
