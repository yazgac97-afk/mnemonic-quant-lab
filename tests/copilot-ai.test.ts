import { it, expect } from 'vitest';
import { buildMessages } from '../src/ai/client';
import { systemPrompt, MODE_PROMPTS } from '../server/prompts.mjs';

it('server and app share one prompt file, with the copilot mode and the page text', () => {
  expect(MODE_PROMPTS.copilot).toMatch(/IN-APP ASSISTANT/);
  const p = systemPrompt('copilot', 'tr', '', 'Rulet: tek sayı 35’e 1 öder', 'Gambling Math Lab');
  expect(p).toMatch(/Respond in Turkish/);
  expect(p).toMatch(/<page>\nRulet/);
  expect(p).toMatch(/App: Gambling Math Lab/);
  expect(p).toMatch(/\[\[calc:/);
});

it('screenshots go into the last user turn as image blocks, before the text', () => {
  const m = buildMessages([{ role: 'user', content: 'a' }, { role: 'assistant', content: 'b' }, { role: 'user', content: 'what is this?' }],
    { images: [{ mediaType: 'image/jpeg', base64: 'AAAA' }] }) as { role: string; content: unknown }[];
  expect(m[0].content).toBe('a');
  const last = m[2].content as { type: string; text?: string; source?: { media_type: string } }[];
  expect(last[0]).toMatchObject({ type: 'image', source: { media_type: 'image/jpeg' } });
  expect(last[1]).toMatchObject({ type: 'text', text: 'what is this?' });
});

import { courseKnowledge } from '../src/ai/knowledge';
it('the assistant gets the course knowledge (hooks, cards, summaries) and the five answer styles', () => {
  for (const lang of ['en', 'tr']) {
    const k = courseKnowledge(lang);
    expect(k.length).toBeLessThan(40000);
    expect(k).toMatch(lang === 'tr' ? /Kürsü/ : /Podium/);
    expect(k).toMatch(/2[.,]598[.,]960/);
    const p = systemPrompt('copilot', lang, '', 'page', 'Gambling Math Lab', k);
    expect(p).toMatch(/<knowledge>/);
    expect(p).toMatch(/SHORTCUTS = /);
    expect(p).toMatch(/MEMORY TECHNIQUES = /);
    expect(p).toMatch(/INTUITION = /);
  }
});
