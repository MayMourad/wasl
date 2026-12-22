// Landing performance snapshot (production build). Usage: node scripts/measure-landing.mjs http://localhost:4174
import { chromium } from '@playwright/test';
const url = process.argv[2] ?? 'http://localhost:4173';
const browser = await chromium.launch();
const out = [];
for (const [label, viewport] of [['desktop 1440x900', { width: 1440, height: 900 }], ['mobile 390x844', { width: 390, height: 844 }]]) {
  const ctx = await browser.newContext({ viewport });
  const page = await ctx.newPage();
  let bytes = 0;
  page.on('response', async (r) => { try { bytes += (await r.body()).length; } catch {} });
  await page.addInitScript(() => {
    window.__m = { lcp: 0, cls: 0, longTasks: 0 };
    new PerformanceObserver((l) => { for (const e of l.getEntries()) window.__m.lcp = e.startTime; }).observe({ type: 'largest-contentful-paint', buffered: true });
    new PerformanceObserver((l) => { for (const e of l.getEntries()) if (!e.hadRecentInput) window.__m.cls += e.value; }).observe({ type: 'layout-shift', buffered: true });
    new PerformanceObserver((l) => { window.__m.longTasks += l.getEntries().length; }).observe({ type: 'longtask', buffered: true });
  });
  await page.goto(url + '/', { waitUntil: 'networkidle' });
  await page.waitForTimeout(3500);
  const m = await page.evaluate(() => ({ ...window.__m, dcl: performance.getEntriesByType('navigation')[0].domContentLoadedEventEnd }));
  out.push({ label, lcpMs: Math.round(m.lcp), cls: +m.cls.toFixed(4), longTasks: m.longTasks, domContentLoadedMs: Math.round(m.dcl), transferredKB: Math.round(bytes / 1024) });
  await ctx.close();
}
await browser.close();
console.log(JSON.stringify(out, null, 2));
