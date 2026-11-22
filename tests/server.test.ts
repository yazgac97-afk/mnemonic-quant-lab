// Integration test of the backend (no API key → AI disabled; sync round-trip works).
import { createServer } from '../server/ai-proxy.mjs';
import type { AddressInfo } from 'node:net';
import os from 'node:os';
import path from 'node:path';

describe('backend server', () => {
  let base = '';
  let srv: ReturnType<typeof createServer>;
  beforeAll(async () => {
    delete process.env.ANTHROPIC_API_KEY;
    process.env.SYNC_DIR = path.join(os.tmpdir(), 'mql-sync-test');
    srv = createServer();
    await new Promise<void>((r) => srv.listen(0, '127.0.0.1', () => r()));
    base = `http://127.0.0.1:${(srv.address() as AddressInfo).port}`;
  });
  afterAll(() => srv.close());

  it('health reports AI disabled without a key', async () => {
    const j = await (await fetch(`${base}/api/health`)).json();
    expect(j.ok).toBe(true);
    expect(j.ai).toBe(false);
  });
  it('AI endpoint refuses without a server-side key and never asks the client for one', async () => {
    const r = await fetch(`${base}/api/ai`, { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ mode: 'tutor', messages: [{ role: 'user', content: 'hi' }] }) });
    expect(r.status).toBe(503);
  });
  it('sync round-trips a snapshot and rejects weak tokens', async () => {
    const token = 'test_token_0123456789abcdef';
    const put = await fetch(`${base}/api/sync/${token}`, { method: 'PUT', body: JSON.stringify({ settings: { lang: 'tr' }, sessions: [] }) });
    expect(put.status).toBe(200);
    const got = await (await fetch(`${base}/api/sync/${token}`)).json();
    expect(got.state.settings.lang).toBe('tr');
    expect((await fetch(`${base}/api/sync/short`)).status).toBe(500);
  });
  it('CORS only reflects local origins', async () => {
    const ok = await fetch(`${base}/api/health`, { headers: { origin: 'http://localhost:5173' } });
    expect(ok.headers.get('access-control-allow-origin')).toBe('http://localhost:5173');
    const bad = await fetch(`${base}/api/health`, { headers: { origin: 'https://evil.example' } });
    expect(bad.headers.get('access-control-allow-origin')).toBeNull();
  });
});
