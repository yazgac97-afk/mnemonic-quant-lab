// Streaming AI answers (as in Marginalia): text arrives in pieces, overloaded is retried,
// an answer cut at the length limit is continued, and an unfinished formula is held back while streaming.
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

const { askAI, setDeviceKey, holdOpenMath } = await import('../src/ai/client');

function sse(parts: string[], stop = 'end_turn'): Response {
  const ev = (o: unknown) => `event: x\ndata: ${JSON.stringify(o)}\n\n`;
  const body = [ev({ type: 'message_start' }), ...parts.map((p) => ev({ type: 'content_block_delta', delta: { type: 'text_delta', text: p } })), ev({ type: 'message_delta', delta: { stop_reason: stop } }), ev({ type: 'message_stop' })].join('');
  const enc = new TextEncoder().encode(body);
  // split into odd-sized chunks so event boundaries fall inside chunks
  const stream = new ReadableStream({ start(c) { for (let i = 0; i < enc.length; i += 7) c.enqueue(enc.slice(i, i + 7)); c.close(); } });
  return new Response(stream, { status: 200, headers: { 'content-type': 'text/event-stream' } });
}

describe('AI streaming', () => {
  beforeEach(() => { mem.clear(); vi.restoreAllMocks(); setDeviceKey('sk-ant-test-stream'); });

  it('streams text pieces and returns the whole answer', async () => {
    const seen: string[] = [];
    vi.stubGlobal('fetch', vi.fn(async (_u: string, init: RequestInit) => {
      expect(JSON.parse(init.body as string).stream).toBe(true);
      return sse(['Hel', 'lo ', 'world']);
    }));
    const r = await askAI('copilot', [{ role: 'user', content: 'hi' }], { includeRecentSessions: false, onDelta: (t) => seen.push(t) });
    expect(r).toBe('Hello world');
    expect(seen.length).toBeGreaterThan(2);
    expect(seen.at(-1)).toBe('Hello world');
  });

  it('retries when the service is overloaded', async () => {
    vi.useFakeTimers();
    let n = 0;
    vi.stubGlobal('fetch', vi.fn(async () => (++n === 1 ? new Response('{"error":{"type":"overloaded_error","message":"Overloaded"}}', { status: 529 }) : sse(['ok']))));
    const p = askAI('copilot', [{ role: 'user', content: 'hi' }], { includeRecentSessions: false, onDelta: () => {} });
    await vi.advanceTimersByTimeAsync(2500);
    expect(await p).toBe('ok');
    expect(n).toBe(2);
    vi.useRealTimers();
  });

  it('continues an answer cut at the length limit', async () => {
    let n = 0;
    const bodies: { messages: { role: string }[] }[] = [];
    vi.stubGlobal('fetch', vi.fn(async (_u: string, init: RequestInit) => { bodies.push(JSON.parse(init.body as string)); return ++n === 1 ? sse(['part one '], 'max_tokens') : sse(['part two']); }));
    const r = await askAI('copilot', [{ role: 'user', content: 'hi' }], { includeRecentSessions: false, onDelta: () => {} });
    expect(r).toBe('part one part two');
    expect(bodies[1].messages.at(-2)!.role).toBe('assistant');
  });

  it('stop keeps what was written so far', async () => {
    const ac = new AbortController();
    vi.stubGlobal('fetch', vi.fn(async (_u: string, init: RequestInit) => {
      const enc = new TextEncoder();
      const stream = new ReadableStream({
        start(c) {
          c.enqueue(enc.encode(`data: ${JSON.stringify({ type: 'content_block_delta', delta: { type: 'text_delta', text: 'partial' } })}\n\n`));
          (init.signal as AbortSignal).addEventListener('abort', () => c.error(new DOMException('aborted', 'AbortError')));
        },
      });
      return new Response(stream, { status: 200, headers: { 'content-type': 'text/event-stream' } });
    }));
    const p = askAI('copilot', [{ role: 'user', content: 'hi' }], { includeRecentSessions: false, signal: ac.signal, onDelta: () => ac.abort() });
    expect(await p).toBe('partial');
  });

  it('holds back an unfinished formula or calc tag while streaming', () => {
    expect(holdOpenMath('Price is $\\frac{1')).toBe('Price is ');
    expect(holdOpenMath('A $$x^2')).toBe('A ');
    expect(holdOpenMath('A $x$ done')).toBe('A $x$ done');
    expect(holdOpenMath('Total [[calc: 2+')).toBe('Total ');
    expect(holdOpenMath('Total [[calc: 2+2]] ok')).toBe('Total [[calc: 2+2]] ok');
  });
});
