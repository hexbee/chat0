import assert from 'node:assert/strict';
import test from 'node:test';

import {
  ChatRequestSchema,
  DEFAULT_MODEL,
  MODEL_ALLOWLIST,
  resolveModel,
} from '../app/api/chat/validation';

test('ChatRequestSchema accepts valid payloads', () => {
  const parsed = ChatRequestSchema.safeParse({
    messages: [
      {
        role: 'user',
        content: 'Hello, world!',
      },
      {
        role: 'assistant',
        content: [
          {
            type: 'text',
            text: 'Hi there! How can I help you?',
          },
        ],
      },
    ],
    model: DEFAULT_MODEL,
  });

  assert.equal(parsed.success, true);
});

test('ChatRequestSchema rejects missing messages', () => {
  const parsed = ChatRequestSchema.safeParse({
    messages: [],
  });

  assert.equal(parsed.success, false);
});

test('resolveModel returns default when unspecified', () => {
  assert.equal(resolveModel(undefined), DEFAULT_MODEL);
  assert.equal(resolveModel(null), DEFAULT_MODEL);
  assert.equal(resolveModel('   '), DEFAULT_MODEL);
});

test('resolveModel accepts allowlisted models', () => {
  for (const model of MODEL_ALLOWLIST) {
    assert.equal(resolveModel(model), model);
  }
});

test('resolveModel rejects disallowed models', () => {
  assert.throws(() => resolveModel('gpt-3.5-turbo'), /not permitted/);
});
