import { test, expect, type Page } from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';

// v0.2 regression: automated accessibility (axe-core, WCAG 2.1 A/AA rules), keyboard,
// reduced motion, Arabic RTL layout and horizontal overflow.

const ROUTES = ['/', '/demo', '/discover', '/discover/request', '/connect', '/labs', '/hubs', '/insights', '/insights/demand', '/insights/accessibility', '/insights/planner', '/insights/evidence', '/insights/impact', '/about', '/profile', '/admin'];

async function fresh(page: Page, path = '/') {
  await page.goto('/');
  await page.evaluate(() => localStorage.clear());
  await page.goto(path);
}

test.describe('A11Y-01 axe-core WCAG 2.2 AA scan', () => {
  for (const r of ROUTES) {
    test(`no serious or critical violations on ${r}`, async ({ page }) => {
      await page.emulateMedia({ reducedMotion: 'reduce' });
      await fresh(page, r);
      await expect(page.locator('main h1').first()).toBeVisible();
      const results = await new AxeBuilder({ page }).withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa']).analyze();
      const bad = results.violations.filter((v) => v.impact === 'serious' || v.impact === 'critical');
      expect(bad.map((v) => `${v.id}: ${v.nodes.map((n) => n.target.join(' ')).slice(0, 3).join(' | ')}`)).toEqual([]);
    });
  }
});

test('A11Y-02 Arabic RTL passes axe on the landing page and planner', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await fresh(page, '/');
  await page.getByRole('button', { name: /Language/ }).click();
  await expect(page.locator('html')).toHaveAttribute('dir', 'rtl');
  for (const r of ['/', '/insights/planner']) {
    await page.goto(r);
    const results = await new AxeBuilder({ page }).withTags(['wcag2a', 'wcag2aa']).analyze();
    expect(results.violations.filter((v) => v.impact === 'serious' || v.impact === 'critical').map((v) => v.id)).toEqual([]);
  }
});

test('A11Y-03 keyboard: skip link, index menu with focus trap and Escape', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await fresh(page, '/');
  const skip = page.getByRole('link', { name: 'Skip to content' });
  await skip.focus();
  expect(await skip.evaluate((e) => e.getBoundingClientRect().top >= 0)).toBe(true);
  await page.keyboard.press('Enter');
  await expect(page.locator('#main')).toBeFocused();
  await page.getByRole('button', { name: 'Index' }).focus();
  await page.keyboard.press('Enter');
  const dialog = page.getByRole('dialog');
  await expect(dialog).toBeVisible();
  await expect(dialog.getByRole('button', { name: 'Close menu' })).toBeFocused();
  for (let i = 0; i < 25; i++) await page.keyboard.press('Tab');
  expect(await dialog.evaluate((d) => d.contains(document.activeElement))).toBe(true);
  await page.keyboard.press('Escape');
  await expect(dialog).toHaveCount(0);
  await expect(page.getByRole('button', { name: 'Index' })).toBeFocused();
});

test('A11Y-04 keyboard: loom steps and majlis seats are operable', async ({ page }) => {
  await fresh(page, '/');
  const step = page.getByRole('button', { name: /Equity/ }).first();
  await step.focus();
  await page.keyboard.press('Enter');
  await expect(step).toHaveAttribute('aria-pressed', 'true');
  const seat = page.getByRole('button', { name: /^Liwa:/ });
  await seat.focus();
  await page.keyboard.press('Enter');
  await expect(seat).toHaveAttribute('aria-pressed', 'true');
  await expect(page.locator('.mj-readout')).toContainText('Liwa');
  const pull = page.getByRole('button', { name: 'No robotics kits' });
  await pull.focus();
  await page.keyboard.press('Enter');
  await expect(page.locator('.mj-verdict')).toContainText('Local leads at 85.65');
});

test('A11Y-05 reduced motion: content is visible without animation', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await fresh(page, '/');
  await expect(page.locator('html')).not.toHaveClass(/js-reveal/);
  const opacities = await page.locator('[data-reveal]').evaluateAll((els) => els.map((e) => getComputedStyle(e).opacity));
  expect(opacities.every((o) => o === '1')).toBe(true);
  const anim = await page.locator('.mj-warp-path').first().evaluate((e) => getComputedStyle(e).animationName);
  expect(anim).toBe('none');
});

test('A11Y-06 motion enabled: reveals settle once scrolled into view', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'no-preference' });
  await fresh(page, '/');
  await expect(page.locator('html')).toHaveClass(/js-reveal/);
  const row = page.locator('.ledger-row').first();
  await row.scrollIntoViewIfNeeded();
  await expect(row).toHaveClass(/is-in/);
});

test('A11Y-07 no horizontal overflow at 360px in English and Arabic', async ({ page }) => {
  await page.setViewportSize({ width: 360, height: 780 });
  await fresh(page, '/');
  for (const lang of ['en', 'ar']) {
    if (lang === 'ar') await page.getByRole('button', { name: /Language/ }).click();
    for (const r of ['/', '/demo', '/discover', '/connect', '/labs', '/hubs', '/insights', '/insights/planner', '/admin']) {
      await page.goto(r);
      await page.waitForTimeout(150);
      const over = await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
      expect(over, `${lang} ${r}`).toBeLessThanOrEqual(0);
    }
  }
});
