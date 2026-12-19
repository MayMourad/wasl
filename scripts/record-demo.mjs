// Records a ~110 s caption-overlaid walkthrough of the DEPLOYED prototype (no audio).
// Usage: node scripts/record-demo.mjs <outDir>   → writes a .webm; convert to MP4 with ffmpeg (libx264).
import { chromium } from '@playwright/test';
const BASE = 'https://wasl-dhafra.vercel.app';
const OUT = process.argv[2];
const W = 1280, H = 720;
const browser = await chromium.launch();
const ctx = await browser.newContext({ viewport: { width: W, height: H }, recordVideo: { dir: OUT, size: { width: W, height: H } } });
const page = await ctx.newPage();
const wait = (s) => page.waitForTimeout(s * 1000);
const t0 = Date.now();
const log = [];
async function caption(text) {
  log.push(`${((Date.now() - t0) / 1000).toFixed(1)}s  ${text}`);
  await page.evaluate((t) => {
    let el = document.getElementById('rec-caption');
    if (!el) {
      el = document.createElement('div'); el.id = 'rec-caption';
      el.style.cssText = 'position:fixed;left:50%;bottom:28px;transform:translateX(-50%);max-width:1040px;z-index:99999;background:rgba(57,44,64,.92);color:#FAF5EC;font:500 21px/1.4 "IBM Plex Sans",Arial,sans-serif;padding:14px 22px;border-radius:6px;box-shadow:0 6px 24px rgba(0,0,0,.25);text-align:center;transition:opacity .3s';
      const tag = document.createElement('div'); tag.id = 'rec-tag';
      tag.style.cssText = 'position:fixed;right:14px;top:44px;z-index:99999;background:rgba(150,83,65,.95);color:#fff;font:600 11px/1 "IBM Plex Mono",monospace;letter-spacing:.06em;padding:6px 9px;border-radius:4px';
      tag.textContent = 'SCREEN RECORDING · LIVE PROTOTYPE · CAPTIONS ADDED';
      document.body.append(el, tag);
    }
    el.textContent = t;
  }, text);
}
async function scrollTo(sel) {
  await page.evaluate((s) => document.querySelector(s)?.scrollIntoView({ behavior: 'smooth', block: 'start' }), sel);
  await wait(1.2);
  await page.evaluate(() => window.scrollBy({ top: -90, behavior: 'smooth' }));
  await wait(0.6);
}

await page.goto(BASE + '/');
await page.evaluate(() => localStorage.clear());
await page.reload(); await page.waitForLoadState('networkidle');
await caption('WASL | وصل — a regional education intelligence network for Al Dhafra, UAE.');
await wait(5);
await caption('Live at wasl-dhafra.vercel.app. Let us follow one learning request through the engine.');
await wait(3.5);
await page.getByRole('link', { name: 'Explore the live demo' }).click();
await page.waitForURL(/\/demo$/); await page.waitForSelector('#demo-reference-h');
await caption('The guided demo runs on the real WASL engine: 120 synthetic learners, 7 communities, a 30-learner workshop.');
await wait(5.5);
await scrollTo('#demo-request-h');
await caption('A Grade 10 learner in Madinat Zayed wants AI & robotics — but has no transport.');
await wait(4);
await page.getByRole('button', { name: 'Submit this demo request' }).click();
await caption('The anonymous request is submitted — no name or school record is collected.');
await wait(3.5);
await scrollTo('#demo-demand-h');
await caption('Regional demand updates: 120 → 121 unique learners, counted once and classified as unmet.');
await wait(6);
await scrollTo('#demo-equity-h');
await caption('Equity: Al Sila (10 requests) outranks Liwa (24) — every Al Sila learner is unserved and further from provision.');
await wait(7);
await scrollTo('#demo-match-h');
await caption('For each model the engine matches an expert, a venue and kits, and runs every mandatory check.');
await wait(5);
await scrollTo('#demo-compare-h');
await caption('Three ways to deliver, now for 31 learners: hybrid 89.48 · local 84.39 · centralised 65.88.');
await wait(7);
await scrollTo('#demo-change-h');
await caption('Now change one real-world constraint: no robotics kits at the hybrid venue.');
await wait(3.5);
await page.getByRole('button', { name: 'No robotics kits at the hybrid venue' }).click();
await wait(1);
await caption('Hybrid becomes infeasible. The engine re-ranks and recommends local delivery — and explains why.');
await wait(7);
await page.goto(BASE + '/insights/planner'); await page.waitForSelector('[data-testid="dss-local"]');
await caption('The same state drives the institutional Delivery Planner, with every cost and assumption editable.');
await wait(4.5);
await page.evaluate(() => window.scrollBy({ top: 520, behavior: 'smooth' }));
await wait(4.5);
await page.goto(BASE + '/demo'); await page.waitForSelector('#demo-reference-h');
await page.getByRole('button', { name: 'Reset demo' }).first().click();
await scrollTo('#demo-compare-h');
await caption('Reset restores the reference case: hybrid delivery, DSS 90.83, 28 of 30 learners, AED 1,950 (modelled).');
await wait(6.5);
await scrollTo('#demo-close-h');
await caption('WASL transforms educational demand into actionable, equitable and cost-efficient educational delivery.');
await wait(6);
await page.evaluate(() => window.scrollTo({ top: document.body.scrollHeight, behavior: 'smooth' }));
await wait(1.2);
await caption('Talent knows no distance. Opportunity should too. — May Ahmed Mourad · Shamsa Faris Al Mazrouei · Fatima Mohamed Al Mazrouei, ADNOC Schools Madinat Zayed');
await wait(7);
const video = page.video();
await ctx.close(); await browser.close();
console.log('video', await video.path());
console.log(log.join('\n'));
console.log('duration', ((Date.now() - t0) / 1000).toFixed(1));
