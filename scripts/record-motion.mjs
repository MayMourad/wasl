// Records the v0.4 landing in motion (intro weave, a seat, two pulled threads) as WebM.
// Usage: WASL_URL=http://localhost:5179 node scripts/record-motion.mjs docs/v0.4/recording
import { chromium } from '@playwright/test';
import { mkdirSync, readdirSync, renameSync } from 'node:fs';
import { join } from 'node:path';

const base = process.env.WASL_URL ?? 'http://localhost:4173';
const out = process.argv[2] ?? 'docs/v0.4/recording';
mkdirSync(out, { recursive: true });

async function take(name, reducedMotion, steps) {
  const browser = await chromium.launch();
  const ctx = await browser.newContext({ viewport: { width: 1440, height: 900 }, reducedMotion, recordVideo: { dir: out, size: { width: 1440, height: 900 } } });
  const page = await ctx.newPage();
  await page.goto(base + '/');
  await page.evaluate(() => localStorage.clear());
  await page.goto(base + '/');
  await steps(page);
  const v = page.video();
  await ctx.close();
  await browser.close();
  const p = await v.path();
  renameSync(p, join(out, name));
  console.log('saved', name);
}

await take('majlis-motion.webm', 'no-preference', async (page) => {
  await page.waitForTimeout(3600); // the intro: threads draw from each seat, the plan weaves
  await page.getByRole('button', { name: /^Liwa/ }).click();
  await page.waitForTimeout(1600);
  await page.getByRole('button', { name: 'No robotics kits' }).click();
  await page.waitForTimeout(2400); // hybrid unravels; local takes the lead at 85.65
  await page.getByRole('button', { name: 'Hybrid venue 60 min away' }).click();
  await page.waitForTimeout(2200);
  await page.getByRole('button', { name: 'Hybrid venue 60 min away' }).click(); // release
  await page.waitForTimeout(2200);
});

await take('majlis-reduced-motion.webm', 'reduce', async (page) => {
  await page.waitForTimeout(1500);
  await page.getByRole('button', { name: 'No robotics kits' }).click();
  await page.waitForTimeout(1500);
});

console.log(readdirSync(out).join('\n'));
