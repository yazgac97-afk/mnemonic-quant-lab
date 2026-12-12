import { describe, it, expect, vi } from 'vitest';
vi.mock('../src/platform', () => ({ downloadText: () => {} }));
import { checkBackup } from '../src/ui/screens/settings/BackupPanel';
import { SCHEMA_VERSION } from '../src/core/store';

describe('backup file check', () => {
  it('rejects non-objects, foreign files, newer schema and damaged lists', () => {
    expect(checkBackup(null).ok).toBe(false);
    expect(checkBackup({ a: 1 }).ok).toBe(false);
    expect(checkBackup({ settings: {}, version: SCHEMA_VERSION + 1 }).ok).toBe(false);
    expect(checkBackup({ settings: {}, version: SCHEMA_VERSION, sessions: {} }).ok).toBe(false);
    expect(checkBackup({ settings: {}, version: SCHEMA_VERSION, memCards: [] }).ok).toBe(false);
  });
  it('accepts a current file and warns for old or partial ones', () => {
    expect(checkBackup({ settings: {}, version: SCHEMA_VERSION, sessions: [] })).toEqual({ ok: true, warnings: [] });
    const r = checkBackup({ settings: {}, version: 1, _meta: { partial: true } });
    expect(r.ok && r.warnings.length).toBe(2);
  });
});
