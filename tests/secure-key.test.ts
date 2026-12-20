// @vitest-environment jsdom
// The API key store (Dec 2026): legacy localStorage key moves into the platform store; never in app state or backups.
import { describe, expect, it, beforeEach } from 'vitest';

describe('secure key store', () => {
  beforeEach(() => { localStorage.clear(); delete (window as { mqlSecure?: unknown }).mqlSecure; });
  it('Windows app: moves a legacy key into safeStorage and reads it from there', async () => {
    let stored = '';
    (window as unknown as { mqlSecure: unknown }).mqlSecure = { available: () => true, get: () => stored, set: (v: string) => { stored = v; return true; }, remove: () => { stored = ''; } };
    localStorage.setItem('mql.ai.deviceKey', 'sk-ant-test-123456');
    const m = await import('../src/ai/secureKey');
    await m.initSecureKey();
    expect(stored).toBe('sk-ant-test-123456');
    expect(localStorage.getItem('mql.ai.deviceKey')).toBeNull();
    expect(m.readKey()).toBe('sk-ant-test-123456');
    expect(m.keyStore()).toBe('windows-safestorage');
    m.writeKey('');
    expect(stored).toBe('');
  });
  it('the key is not part of the app state or a backup', async () => {
    const m = await import('../src/ai/secureKey');
    m.writeKey('sk-ant-secret-999999');
    const { getState } = await import('../src/core/store');
    expect(JSON.stringify(getState())).not.toContain('sk-ant-secret');
    expect(localStorage.getItem('mql.state.v1') ?? '').not.toContain('sk-ant-secret');
  });
});
