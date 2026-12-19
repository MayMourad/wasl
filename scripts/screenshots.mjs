// Visual review screenshots. Usage: node scripts/screenshots.mjs [outDir] [filter]
// Requires the production preview on http://localhost:4173 (npm run build && npm run preview).
import { chromium } from '@playwright/test';
import { mkdirSync } from 'node:fs';

const BASE = process.env.WASL_URL ?? 'http://localhost:4173';
const out = process.argv[2] ?? 'docs/screenshots';
const filter = process.argv[3] ?? '';
mkdirSync(out, { recursive: true });

const SHOTS = [
  { name: '01-landing-desktop', path: '/', w: 1440, h: 900, full: true },
  { name: '02-landing-mobile', path: '/', w: 390, h: 844, full: true },
  { name: '03-discover', path: '/discover', w: 1440, h: 900, full: true },
  { name: '04-connect', path: '/connect', w: 1440, h: 900, full: true },
  { name: '05-labs', path: '/labs', w: 1440, h: 900, full: true },
  { name: '06-hubs', path: '/hubs', w: 1440, h: 900, full: true },
  { name: '07-insights-overview', path: '/insights', w: 1440, h: 900, full: true, role: 'decision-maker' },
  { name: '08-delivery-planner', path: '/insights/planner', w: 1440, h: 900, full: true, role: 'decision-maker' },
  { name: '09-admin', path: '/admin', w: 1440, h: 900, full: true, role: 'admin' },
  { name: '10-arabic-rtl-landing', path: '/', w: 1440, h: 900, full: false, lang: 'ar' },
  { name: '11-arabic-rtl-planner', path: '/insights/planner', w: 1440, h: 900, full: false, lang: 'ar', role: 'decision-maker' },
  { name: '12-arabic-rtl-mobile-hubs', path: '/hubs', w: 390, h: 844, full: false, lang: 'ar' },
  { name: '13-request-journey', path: '/discover/request', w: 1440, h: 900, full: true },
  { name: '14-live-demo', path: '/demo', w: 1440, h: 900, full: true },
  { name: '15-live-demo-mobile', path: '/demo', w: 390, h: 844, full: false },
  { name: '16-arabic-rtl-demo', path: '/demo', w: 1440, h: 900, full: false, lang: 'ar' },
];

const browser = await chromium.launch();
for (const s of SHOTS.filter((x) => x.name.includes(filter))) {
  const ctx = await browser.newContext({ viewport: { width: s.w, height: s.h }, deviceScaleFactor: 1, reducedMotion: 'reduce' });
  const page = await ctx.newPage();
  await page.goto(BASE + '/');
  await page.evaluate(() => localStorage.clear());
  await page.goto(BASE + s.path);
  // Apply language/role through the UI so the app's own state logic is used.
  if (s.role) {
    await page.locator('#role-select').selectOption(s.role).catch(() => {});
    await page.goto(BASE + s.path);
  }
  if (s.lang === 'ar') await page.getByRole('button', { name: /Language/ }).first().click();
  await page.waitForTimeout(900);
  // Load lazy images and reveal everything for full-page captures.
  await page.evaluate(async () => {
    document.querySelectorAll('img[loading=lazy]').forEach((img) => img.setAttribute('loading', 'eager'));
    for (let y = 0; y < document.body.scrollHeight; y += 700) {
      window.scrollTo(0, y);
      await new Promise((r) => setTimeout(r, 60));
    }
    window.scrollTo(0, 0);
  });
  await page.evaluate(() => document.querySelectorAll('[data-reveal], .split-text').forEach((el) => el.classList.add('is-in')));
  await page.waitForTimeout(300);
  await page.screenshot({ path: `${out}/${s.name}.png`, fullPage: s.full });
  console.log('saved', s.name);
  await ctx.close();
}
await browser.close();
