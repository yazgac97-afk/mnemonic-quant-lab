// AI is key-only: every request goes straight to api.anthropic.com with the on-device key,
// even if an old backend URL is still in the saved settings. A tested key is marked verified.
import { beforeEach, describe, expect, it, vi } from 'vitest';

const mem = new Map<string, string>();
(globalThis as unknown as { localStorage: Storage }).localStorage = {
  getItem: (k: string) => mem.get(k) ?? null,
  setItem: (k: string, v: string) => void mem.set(k, String(v)),
  removeItem: (k: string) => void mem.delete(k),
  clear: () => mem.clear(),
  key: () => null,
  length: 0,
} as Storage;

const { askAI, aiConfigured, setDeviceKey, testDeviceKey, keyVerified } = await import('../src/ai/client');
const { setState } = await import('../src/core/store');

describe('AI client — direct, key only', () => {
  beforeEach(() => { mem.clear(); vi.restoreAllMocks(); });

  it('is not configured without a key, even with an old backend URL saved', async () => {
    setState((s) => void (s.settings.aiEndpoint = 'http://localhost:8787'));
    expect(aiConfigured()).toBe(false);
    await expect(askAI('tutor', [{ role: 'user', content: 'hi' }])).rejects.toThrow(/key|anahtar/i);
  });

  it('sends to api.anthropic.com with the device key and ignores any backend URL', async () => {
    setState((s) => void (s.settings.aiEndpoint = 'http://localhost:8787'));
    setDeviceKey('sk-ant-test-123456');
    const calls: { url: string; headers: Record<string, string> }[] = [];
    vi.stubGlobal('fetch', vi.fn(async (url: string, init: RequestInit) => {
      calls.push({ url, headers: init.headers as Record<string, string> });
      return new Response(JSON.stringify({ content: [{ type: 'text', text: 'ok' }] }), { status: 200 });
    }));
    expect(await askAI('tutor', [{ role: 'user', content: 'hi' }], { includeRecentSessions: false })).toBe('ok');
    expect(calls).toHaveLength(1);
    expect(calls[0].url).toBe('https://api.anthropic.com/v1/messages');
    expect(calls[0].headers['x-api-key']).toBe('sk-ant-test-123456');
    expect(calls[0].headers['anthropic-dangerous-direct-browser-access']).toBe('true');
  });

  it('marks a working key as verified, and a new key clears it', async () => {
    setDeviceKey('sk-ant-test-aaaaaa');
    vi.stubGlobal('fetch', vi.fn(async () => new Response(JSON.stringify({ content: [] }), { status: 200 })));
    expect((await testDeviceKey()).ok).toBe(true);
    expect(keyVerified()).not.toBeNull();
    setDeviceKey('sk-ant-test-bbbbbb');
    expect(keyVerified()).toBeNull();
  });

  it('a rejected key is reported and not verified', async () => {
    setDeviceKey('sk-ant-bad-cccccc');
    vi.stubGlobal('fetch', vi.fn(async () => new Response(JSON.stringify({ error: { message: 'invalid x-api-key' } }), { status: 401 })));
    const r = await testDeviceKey();
    expect(r.ok).toBe(false);
    expect(keyVerified()).toBeNull();
  });
});
