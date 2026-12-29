/**
 * Navigation revision v2 audit (29 Dec 2026, docs/IA_SPEC.md). Run against the two built apps served on 4701 (MQL)
 * and 4702 (Gambling Math Lab): node tests/e2e/nav-audit-v2.mjs
 * Checks, on every module page and the main pages:
 *  1. the active menu item is the breadcrumb's first link (one home per module);
 *  2. no horizontal overflow at 412 px (phone) and 1366 px;
 *  3. at the bottom of the page, no primary control lies under the floating AI button;
 *  4. opening pages without answering anything starts no module (Progress shows 0 in progress);
 *  5. "What you must know" appears at most once per page.
 */
import { chromium } from '/home/claude/.npm-global/lib/node_modules/playwright/index.mjs';
const b = await chromium.launch({ executablePath: '/usr/bin/google-chrome', args: ['--no-sandbox'] });
const PAGES = {
  4702: ['ghome', 'gcourses', 'gdrills', 'gdrills/rl-ha', 'gdrills/ev', 'gmodule/roulette', 'gmodule/holdem', 'gmodule/arith', 'gamble/lesson:b2a', 'basics', 'basics/combi', 'sheet/mod:g-roulette', 'progress', 'tools', 'calc'],
  4701: ['dashboard', 'mhub/memory', 'mhub/math', 'mhub/finance', 'mhub/intel', 'academy', 'academy/loci', 'memory', 'math', 'tmtests', 'options', 'fixed', 'arena', 'floor', 'calibration', 'social', 'sheet/mod:arena', 'progress', 'tools', 'coach'],
};
const fails = [];
for (const port of [4702, 4701]) {
  for (const w of [1366, 412]) {
    const ctx = await b.newContext({ viewport: { width: w, height: 860 } });
    const p = await ctx.newPage(); const errs = []; p.on('pageerror', (e) => errs.push(e.message));
    await p.addInitScript(() => { if (!localStorage.getItem('mql.state.v1')) localStorage.setItem('mql.state.v1', JSON.stringify({ settings: { lang: 'tr' } })); });
    await p.goto(`http://localhost:${port}/#/settings`); await p.waitForTimeout(800);
    for (const r of PAGES[port]) {
      await p.goto(`http://localhost:${port}/#/${r}`); await p.waitForTimeout(900);
      const x = await p.evaluate(() => {
        const crumbRoot = document.querySelector('.mstrip-crumb > button')?.textContent?.trim() ?? null;
        const active = document.querySelector('.tm-side .tm-si.on .tm-sl')?.textContent?.trim() ?? null;
        const overflow = document.documentElement.scrollWidth > innerWidth + 1;
        const sheetLinks = [...document.querySelectorAll('.main .content button')].filter((b) => b.offsetParent && /Bilmen gerekenler/.test(b.textContent ?? '') && !b.closest('.gmod-sec')).length;
        return { crumbRoot, active, overflow, sheetLinks };
      });
      if (w > 500 && x.crumbRoot && x.active && x.crumbRoot !== x.active) fails.push(`${port} ${r}: breadcrumb "${x.crumbRoot}" ≠ menu "${x.active}"`);
      if (x.overflow) fails.push(`${port} ${r} @${w}: horizontal overflow`);
      if (x.sheetLinks > 1) fails.push(`${port} ${r}: "Bilmen gerekenler" ${x.sheetLinks}×`);
      // bottom of the page: primary controls must not be under the floating button
      await p.evaluate(() => document.querySelector('.main')?.scrollTo(0, 1e6)); await p.waitForTimeout(250);
      const covered = await p.evaluate(() => {
        const fab = document.querySelector('.cp-fab')?.getBoundingClientRect(); if (!fab) return [];
        const out = [];
        for (const el of document.querySelectorAll('.mfoot-next, .gmod-next, .resume-card, .tm-start, .btn.primary')) {
          const r = el.getBoundingClientRect(); if (!r.width || r.bottom < 0 || r.top > innerHeight) continue;
          const hit = !(r.right < fab.left || r.left > fab.right || r.bottom < fab.top || r.top > fab.bottom);
          if (hit) out.push((el.textContent ?? '').trim().slice(0, 30));
        }
        return out;
      });
      if (covered.length) fails.push(`${port} ${r} @${w}: under the AI button: ${covered.join(' | ')}`);
    }
    // nothing was answered: no module may be "in progress"
    await p.goto(`http://localhost:${port}/#/progress`); await p.waitForTimeout(900);
    const started = await p.evaluate(() => document.querySelectorAll('.ph-totals > div')[1]?.querySelector('b')?.textContent ?? '?');
    if (started !== '0') fails.push(`${port} @${w}: visiting pages started ${started} modules`);
    if (errs.length) fails.push(`${port} @${w}: page errors ${errs.slice(0, 2).join(' / ')}`);
    await ctx.close();
  }
}
console.log(fails.length ? `FAIL ${fails.length}\n${fails.join('\n')}` : 'PASS — navigation audit v2');
await b.close();
process.exit(fails.length ? 1 : 0);
