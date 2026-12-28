import { chromium } from '/home/claude/.npm-global/lib/node_modules/playwright/index.mjs';
const b = await chromium.launch({ executablePath: '/usr/bin/google-chrome', args: ['--no-sandbox'] });
const pages = { 4702: ['ghome', 'gdrills', 'gdrills/ev', 'gamble', 'gamble/sim', 'gamble/tools', 'gcourses', 'basics', 'today', 'mastery'], 4701: ['dashboard', 'mhub/memory', 'mhub/math', 'mhub/trading', 'quickmath', 'probability', 'today', 'academy', 'floor', 'mastery'] };
for (const port of [4702, 4701]) {
  const ctx = await b.newContext({ viewport: { width: 1366, height: 900 } });
  const p = await ctx.newPage(); const errs = []; p.on('pageerror', (e) => errs.push(e.message));
  await p.addInitScript(() => { if (!localStorage.getItem('mql.state.v1')) localStorage.setItem('mql.state.v1', JSON.stringify({ settings: { lang: 'tr' } })); });
  await p.goto(`http://localhost:${port}/#/today`); await p.waitForTimeout(1000);
  console.log(port, 'MENU:', (await p.locator('.tm-side .tm-si').allTextContents()).join(' | '));
  for (const r of pages[port]) {
    await p.goto(`http://localhost:${port}/#/${r}`); await p.waitForTimeout(900);
    const info = await p.evaluate(() => {
      const c = document.querySelector('.main .content'); if (!c) return 'no content';
      const btns = [...c.querySelectorAll('button, a')].filter((x) => x.offsetParent).length;
      const h = [...c.querySelectorAll('h1,h2,h3')].slice(0, 12).map((x) => x.textContent.trim().slice(0, 40));
      const tabs = [...c.querySelectorAll('[role=tab], .tm-tab, .tabs button, .seg button')].map((x) => x.textContent.trim().slice(0, 20));
      return `buttons=${btns} height=${c.scrollHeight} H:${h.join(' / ')} TABS:${tabs.slice(0, 12).join(',')}`;
    });
    console.log(`  #/${r}: ${info}`);
    await p.screenshot({ path: `/tmp/pw/audit-${port}-${r.replace('/', '_')}.png` });
  }
  console.log('  errs', errs.slice(0, 3));
  await ctx.close();
}
await b.close();
