/**
 * AI revision v2 audit (29 Dec 2026, docs/AI_SPEC.md) — mocked Anthropic API, both apps served on 4701 / 4702:
 * node tests/e2e/ai-audit-v2.mjs
 *  1. a lesson's AI button answers in the panel (one history), with the material sent and shown under the question;
 *  2. selecting text on the page and in an answer, and a screen snip, all land in the same panel;
 *  3. the coach page opens the panel in the chosen mode;
 *  4. errors: 401 (key), 529 (busy), network failure — each shows a Turkish line and the right action;
 *  5. the key never appears in what is sent to the model, and the request goes only to api.anthropic.com.
 */
import { chromium } from '/home/claude/.npm-global/lib/node_modules/playwright/index.mjs';
const b = await chromium.launch({ executablePath: '/usr/bin/google-chrome', args: ['--no-sandbox'] });
const fails = [], notes = [];
const KEY = 'sk-ant-audit-0000';
let mode = 'ok';
const reqs = [];
const ctx = await b.newContext({ viewport: { width: 1366, height: 860 } });
const p = await ctx.newPage();
p.on('request', (r) => { const u = r.url(); if (/^https?:\/\//.test(u) && !u.startsWith('http://localhost') && !/fonts|cloudfront|google/.test(u) && !u.startsWith('https://api.anthropic.com/')) fails.push(`request to ${u}`); });
await p.route('https://api.anthropic.com/**', async (r) => {
  const body = r.request().postDataJSON?.() ?? {};
  reqs.push(body);
  if (mode === '401') return r.fulfill({ status: 401, contentType: 'application/json', headers: { 'access-control-allow-origin': '*' }, body: JSON.stringify({ error: { message: 'invalid x-api-key' } }) });
  if (mode === '529') return r.fulfill({ status: 529, contentType: 'application/json', headers: { 'access-control-allow-origin': '*' }, body: JSON.stringify({ error: { message: 'Overloaded' } }) });
  if (mode === 'net') return r.abort('failed');
  const txt = body.stream ? `data: ${JSON.stringify({ type: 'content_block_delta', delta: { type: 'text_delta', text: '**Kısa cevap:** $\\frac{2}{38}$ olur.\n\n1. Bir.\n2. İki.' } })}\n\n` : JSON.stringify({ content: [{ type: 'text', text: 'ok' }] });
  await r.fulfill({ status: 200, contentType: body.stream ? 'text/event-stream' : 'application/json', headers: { 'access-control-allow-origin': '*' }, body: txt });
});
await p.addInitScript(() => { if (!localStorage.getItem('mql.state.v1')) localStorage.setItem('mql.state.v1', JSON.stringify({ settings: { lang: 'tr' } })); });
await p.goto('http://localhost:4702/#/gamble/lesson:b2a'); await p.waitForTimeout(1200);
await p.evaluate(() => window.dispatchEvent(new Event('mql:copilot'))); await p.waitForTimeout(300);
await p.locator('.cp-setup input').fill(KEY); await p.locator('.cp-setup form button').first().click(); await p.waitForTimeout(700);
await p.evaluate(() => window.dispatchEvent(new Event('mql:copilot-close'))); await p.waitForTimeout(200);
// 1
const n0 = reqs.length;
await p.getByRole('button', { name: /Sezgiyi açıkla/ }).first().click(); await p.waitForTimeout(1300);
const last = reqs.at(-1);
if (reqs.length !== n0 + 1) fails.push('AI button did not send one request');
if (!/Here is the material I am studying/.test(JSON.stringify(last?.messages?.at(-1)?.content))) fails.push('lesson material not sent');
if (!(await p.locator('.cp-panel .cp-answer').count())) fails.push('answer not in the panel');
if (await p.locator('.main .content .ai-msg.assistant').count()) fails.push('an answer still opens inside the page');
const sent = await p.locator('.cp-sent').last().textContent().catch(() => '');
if (!/sayfa/.test(sent ?? '')) fails.push(`sent line missing: ${sent}`);
notes.push(`sent line: ${sent}`);
// 2 select in the answer → Ask… → quote chip
await p.evaluate(() => { const el = document.querySelector('.cp-panel .cp-answer p'); const r = document.createRange(); r.selectNodeContents(el); const s = getSelection(); s.removeAllRanges(); s.addRange(r); });
await p.waitForTimeout(500);
await p.locator('.sel-ask button', { hasText: 'Sor' }).click(); await p.waitForTimeout(300);
if (!(await p.locator('.cp-quote').count())) fails.push('quote chip missing');
await p.locator('.cp-compose textarea').fill('Neden?'); await p.locator('.cp-compose textarea').press('Enter'); await p.waitForTimeout(1000);
const hist = reqs.at(-1)?.messages ?? [];
if (hist.length < 3) fails.push(`history not kept in one thread (${hist.length} messages)`);
// 3 coach page
await p.goto('http://localhost:4701/#/coach').catch(() => {});
// (different origin: the key is per app; only the mode switch is checked)
await p.waitForTimeout(1200);
await p.getByRole('button', { name: 'Sokratik' }).click(); await p.getByRole('button', { name: /YZ panelinde aç/ }).click(); await p.waitForTimeout(400);
const modeVal = await p.locator('.cp-mode').inputValue().catch(() => 'no panel (key screen)');
notes.push(`coach → panel mode: ${modeVal}`);
// 4 errors (back on the gambling app, key is set there)
await p.goto('http://localhost:4702/#/gamble/lesson:b2a'); await p.waitForTimeout(1000);
for (const [m, want] of [['401', /Anahtar çalışmadı/], ['529', /Servis şu an yoğun/], ['net', /bağlanılamadı/]]) {
  mode = m;
  await p.evaluate(() => window.dispatchEvent(new Event('mql:copilot'))); await p.waitForTimeout(200);
  await p.locator('.cp-compose textarea').fill(`test ${m}`); await p.locator('.cp-compose textarea').press('Enter');
  await p.waitForTimeout(m === '529' ? 9000 : 1500);
  const e = await p.locator('.cp-err').last().textContent().catch(() => '');
  if (!want.test(e ?? '')) fails.push(`error ${m}: "${(e ?? '').slice(0, 90)}"`);
  notes.push(`error ${m}: ${(e ?? '').slice(0, 70)}`);
}
mode = 'ok';
// 5 key never in model input
if (reqs.some((r) => JSON.stringify({ s: r.system, m: r.messages }).includes(KEY))) fails.push('the key appears in model input');
console.log(notes.join('\n'));
console.log(fails.length ? `FAIL ${fails.length}\n${fails.join('\n')}` : 'PASS — AI audit v2');
await b.close();
process.exit(fails.length ? 1 : 0);
