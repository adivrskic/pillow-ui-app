// Every page in a real browser, in light and dark and at three widths: axe, sideways scrolling, console
// errors and layout shift.
import { readFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { withSite } from './browser.mjs';

const axe = readFileSync(createRequire(import.meta.url).resolve('axe-core/axe.min.js'), 'utf8');
const sitemap = readFileSync(new URL('../../build/client/sitemap.xml', import.meta.url), 'utf8');
const paths = [...[...sitemap.matchAll(/<loc>https?:\/\/[^/]+([^<]*)<\/loc>/g)].map((m) => m[1]), '/404'];
const problems = new Map();
const note = (key, where) => problems.set(key, [...(problems.get(key) ?? []), where]);
await withSite(async (browser, at) => {
  for (const [width, scheme] of [[1280, 'light'], [1280, 'dark'], [375, 'light'], [768, 'dark']]) {
    const context = await browser.newContext({ viewport: { width, height: 850 }, colorScheme: scheme, reducedMotion: 'reduce' });
    const page = await context.newPage();
    let here = '';
    page.on('console', (m) => ['error', 'warning'].includes(m.type()) && note(`console ${m.text().slice(0, 160)}`, here));
    page.on('pageerror', (e) => note(`exception ${e.message.slice(0, 160)}`, here));
    for (const path of paths) {
      here = `${path}@${width}${scheme[0]}`;
      await page.addInitScript(() => {
        window.__cls = 0;
        new PerformanceObserver((l) => l.getEntries().forEach((e) => !e.hadRecentInput && (window.__cls += e.value))).observe({ type: 'layout-shift', buffered: true });
      });
      await page.goto(`${at}${path}`, { waitUntil: 'load' });
      await page.waitForTimeout(350);
      const seen = await page.evaluate(() => {
        const doc = document.documentElement;
        const wide = doc.scrollWidth > doc.clientWidth ? [...document.querySelectorAll('body *')].filter((e) => e.getBoundingClientRect().right > doc.clientWidth + 1 && !e.closest('.table, .code, .side, .pw-tabs-list, [popover], .pw-contour')).slice(0, 2).map((e) => `${e.tagName}.${String(e.className).slice(0, 40)}`) : [];
        return { over: doc.scrollWidth - doc.clientWidth, wide, cls: window.__cls };
      });
      if (seen.over > 0) note(`overflow by ${seen.over}px: ${seen.wide.join(' | ')}`, here);
      if (seen.cls > 0.02) note(`layout shift ${seen.cls.toFixed(3)}`, here);
      await page.evaluate(axe);
      const { violations } = await page.evaluate(() => window.axe.run(document, { resultTypes: ['violations'] }));
      for (const v of violations) for (const n of v.nodes.slice(0, 3)) note(`${v.id} (${v.impact}): ${n.target.join(' ').slice(0, 90)} ${(n.any[0]?.message ?? '').slice(0, 120)}`, here);
    }
    await context.close();
  }
});

for (const [k, where] of [...problems].sort((a, b) => b[1].length - a[1].length)) console.log(`${where.length}x ${k}\n     ${[...new Set(where)].slice(0, 4).join(', ')}`);
console.log(`${paths.length} pages, ${problems.size} kinds of problem`);
process.exitCode = problems.size ? 1 : 0;
