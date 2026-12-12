// Schema v3 migration, mergeable sync and the encrypted v2 protocol.
import { createServer } from '../server/ai-proxy.mjs';
import type { AddressInfo } from 'node:net';
import os from 'node:os';
import path from 'node:path';
import { defaultState, migrate, type AppState, type SrsCard } from '../src/core/store';
import { authIdFor, mergeStates, pullV2, pushV2, seal, unseal } from '../src/core/sync';

const card = (id: string, reviews: number[]): SrsCard => ({
  id, deck: 'custom:x', front: id, back: id, createdAt: 0,
  mem: { due: reviews.at(-1) ?? 0, stability: 1, difficulty: 5, reps: reviews.length, lapses: 0, state: 'review', last: reviews.at(-1) ?? null },
  history: reviews.map((t) => ({ t, grade: 3, ms: 1000, elapsedDays: 1, retrievability: 0.9, stabilityAfter: 2 })) as SrsCard['history'],
});
const session = (id: string, t: number) => ({ id, module: 'math' as const, game: 'mixed', startedAt: t, durationMs: 1, items: [], score: 1 });

describe('schema v3 migration', () => {
  it('maps the v0.2 dark theme to the default (Trading Workstation) and adds new collections without touching progress', () => {
    const v2 = { version: 2, settings: { theme: 'dark', lang: 'tr' }, sessions: [session('a', 1)], cards: [card('c', [5])], records: { x: 3 } };
    const s = migrate(v2);
    expect(s.version).toBe(3);
    expect(s.settings.theme).toBe('desk');
    expect(s.settings.lang).toBe('tr');
    expect(s.sessions).toHaveLength(1);
    expect(s.cards[0].history).toHaveLength(1);
    expect(s.records.x).toBe(3);
    expect(s.mistakes).toEqual([]);
    expect(s.settings.fin.dayBasis).toBe(365);
  });
  it('a v3 save from before the 2.0 phase 4–6 fields loads unchanged and gains safe defaults', () => {
    const old = { version: 3, settings: { theme: 'navy', lang: 'en', trainingProfile: 'interview', sessionMinutes: 45 }, sessions: [session('a', 1)],
      palaces: [{ id: 'p', name: 'Flat', loci: ['door', 'mat', 'rack'], createdAt: 1 }], mistakes: [{ id: 'm', t: 1, module: 'math', prompt: 'x', given: '1', answer: '2', ms: 5, tags: [], attempts: [] }] };
    const s = migrate(old);
    expect(s.settings.dashHidden).toEqual([]);
    expect(s.settings.trainingProfile).toBe('interview');
    expect(s.settings.sessionMinutes).toBe(45);
    expect(s.palaces[0]).toEqual(old.palaces[0]);
    expect(s.mistakes).toHaveLength(1);
    expect(s.forecasts).toEqual([]);
    expect(s.majorDict3).toEqual({});
  });
  it('keeps light theme and rejects unknown theme ids', () => {
    expect(migrate({ settings: { theme: 'light' } }).settings.theme).toBe('light');
    expect(migrate({ settings: { theme: 'neon' } }).settings.theme).toBe('desk');
  });
});

describe('mergeStates', () => {
  const mk = (p: Partial<AppState>): AppState => ({ ...defaultState(), ...p });
  it('unions sessions and never drops either side', () => {
    const a = mk({ sessions: [session('s1', 1), session('s2', 2)] });
    const b = mk({ sessions: [session('s2', 2), session('s3', 3)] });
    const { state, report } = mergeStates(a, b);
    expect(state.sessions.map((s) => s.id)).toEqual(['s1', 's2', 's3']);
    expect(report.sessionsAdded).toBe(1);
  });
  it('merges card review logs and takes scheduling from the newer review', () => {
    const a = mk({ cards: [card('c', [10, 20])] });
    const b = mk({ cards: [card('c', [10, 30])] });
    const { state } = mergeStates(a, b);
    expect(state.cards[0].history.map((h) => h.t)).toEqual([10, 20, 30]);
    expect(state.cards[0].mem.last).toBe(30);
  });
  it('keeps local personal associations and maxes personal records', () => {
    const a = mk({ majorDict: { '12': 'tuna' }, records: { r: 5 } });
    const b = mk({ majorDict: { '12': 'other', '13': 'team' }, records: { r: 9 } });
    const { state } = mergeStates(a, b);
    expect(state.majorDict).toEqual({ '12': 'tuna', '13': 'team' });
    expect(state.records.r).toBe(9);
  });
  it('is idempotent', () => {
    const a = mk({ sessions: [session('s1', 1)], cards: [card('c', [1])] });
    const once = mergeStates(a, a).state;
    expect(mergeStates(once, a).state.sessions).toHaveLength(1);
    expect(mergeStates(once, a).state.cards[0].history).toHaveLength(1);
  });
});

describe('sync v2 protocol', () => {
  let base = '';
  let srv: ReturnType<typeof createServer>;
  beforeAll(async () => {
    process.env.SYNC_DIR = path.join(os.tmpdir(), `mql-sync-v2-${Date.now()}`);
    srv = createServer();
    await new Promise<void>((r) => srv.listen(0, '127.0.0.1', () => r()));
    base = `http://127.0.0.1:${(srv.address() as AddressInfo).port}`;
  });
  afterAll(() => srv.close());

  it('encrypts on the device: the blob does not contain the plaintext and wrong tokens cannot decrypt', async () => {
    const blob = await seal('token_aaaaaaaaaaaaaaaa', '{"secret":"progress"}');
    expect(blob.ct).not.toContain('progress');
    expect(await unseal('token_aaaaaaaaaaaaaaaa', blob)).toBe('{"secret":"progress"}');
    await expect(unseal('token_bbbbbbbbbbbbbbbb', blob)).rejects.toBeTruthy();
  });
  it('never sends the raw token to the server', async () => {
    const id = await authIdFor('token_aaaaaaaaaaaaaaaa');
    expect(id).toMatch(/^[a-f0-9]{64}$/);
    expect(id).not.toContain('token');
  });
  it('rejects stale writes with 409 and the current revision', async () => {
    const tok = `device_token_${Date.now()}_${Math.random().toString(36).slice(2, 10)}`;
    expect(await pullV2(base, tok)).toBeNull();
    const first = await pushV2(base, tok, 0, await seal(tok, '{"v":1}'));
    expect(first).toEqual({ ok: true, rev: 1 });
    const stale = await pushV2(base, tok, 0, await seal(tok, '{"v":"stale"}'));
    expect(stale.ok).toBe(false);
    if (!stale.ok) expect(stale.conflict.rev).toBe(1);
    const second = await pushV2(base, tok, 1, await seal(tok, '{"v":2}'));
    expect(second).toEqual({ ok: true, rev: 2 });
    const snap = await pullV2(base, tok);
    expect(await unseal(tok, snap!.blob)).toBe('{"v":2}');
  });
  it('requires a well-formed authorization header', async () => {
    const r = await fetch(`${base}/api/v2/sync`);
    expect(r.status).toBe(401);
  });
});

describe('Trading Workstation default (2026-12-08)', () => {
  it('moves the previous default once, keeps a deliberate choice afterwards', () => {
    const once = migrate({ settings: { theme: 'obsidian' } });
    expect(once.settings.theme).toBe('desk'); // obsidian → tt (2026-12-08) → desk (2026-12-12)
    expect(migrate({ ...once, settings: { ...once.settings, theme: 'obsidian' } }).settings.theme).toBe('obsidian');
    expect(migrate({ settings: { theme: 'light' } }).settings.theme).toBe('light');
  });
});

describe('Spread Desk theme (2026-12-12)', () => {
  it('moves the workstation themes once (dark → desk, white → desk-light), keeps other choices and later choices', () => {
    expect(migrate({ settings: { theme: 'tt', ttLook1: true } }).settings.theme).toBe('desk');
    expect(migrate({ settings: { theme: 'tt-light', ttLook1: true } }).settings.theme).toBe('desk-light');
    expect(migrate({ settings: { theme: 'navy', ttLook1: true } }).settings.theme).toBe('navy');
    const once = migrate({ settings: { theme: 'tt', ttLook1: true } });
    expect(migrate({ ...once, settings: { ...once.settings, theme: 'tt' } }).settings.theme).toBe('tt');
    expect(migrate(undefined).settings.theme).toBe('desk');
  });
});
