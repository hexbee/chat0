# Chat API

This repository exposes an App Router API route that proxies chat completions to the OpenAI-compatible API using the [Vercel AI SDK](https://sdk.vercel.ai/). It supports streaming responses via Server-Sent Events and allows callers to override the model, API key, and base URL on a per-request basis.

## Environment configuration

Set the following environment variables to configure the default credentials used by the API route:

```bash
OPENAI_API_KEY=sk-your-default-key
OPENAI_BASE_URL=https://api.openai.com/v1
```

The `OPENAI_BASE_URL` variable is optional. When it is omitted, the Vercel AI SDK defaults to the standard OpenAI endpoint.

> **Security note:** User-supplied API keys are only used in-memory for the lifetime of the request. They are neither logged nor persisted.

## API

`POST /api/chat`

### Request payload

```json
{
  "messages": [
    { "role": "user", "content": "Hello!" }
  ],
  "model": "gpt-5-mini",
  "apiKey": "sk-live-override-key",
  "baseUrl": "https://my-proxy.example.com/v1"
}
```

- `messages` (required): Array of chat messages. Each message must include a `role` of `system`, `user`, `assistant`, or `tool`, and `content` provided either as a string or an array of text parts.
- `model` (optional): Must be one of the allow-listed models. Defaults to `gpt-5-mini` when omitted or empty.
- `apiKey` (optional): Overrides the default API key for a single request.
- `baseUrl` (optional): Overrides the default base URL for a single request.

### Response

Successful responses stream tokens using the `text/event-stream` content type, compatible with the standard Server-Sent Events protocol. The stream ends with a `[DONE]` sentinel.

### Error responses

The route returns descriptive JSON errors with relevant HTTP status codes for:

- Invalid JSON bodies or schema violations (`400 Bad Request`).
- Missing API credentials (`401 Unauthorized`).
- Upstream provider failures (`5xx Server Error`).

## Running tests

Validation logic is covered by Node.js test cases. Run the tests with:

```bash
node --test
```
