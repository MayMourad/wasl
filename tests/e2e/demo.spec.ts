import { test, expect } from '@playwright/test';

// v0.3 guided demo (/demo): runs on the real engine and app state.
test.beforeEach(async ({ page }) => {
  await page.goto('/');
  await page.evaluate(() => localStorage.clear());
});

test('DEMO-E2E-01 landing CTA opens the demo; request → demand → constraint → reset', async ({ page }) => {
  await page.goto('/');
  await page.getByRole('link', { name: 'Explore the live demo' }).click();
  await expect(page).toHaveURL(/\/demo$/);
  await expect(page.locator('main h1')).toHaveText('From one request to a delivery plan');

  const outcome = page.getByTestId('demo-outcome');
  await expect(outcome).toContainText('Hybrid delivery');
  await expect(page.getByTestId('demo-dss-hybrid')).toContainText('90.83');

  const D = page.locator('.demo-kpi').first();
  await expect(D).toContainText('120');
  await page.getByRole('button', { name: 'Submit this demo request' }).click();
  await expect(page.getByText(/Recorded as REQ-DEMO-/)).toBeVisible();
  await expect(D).toContainText('121');
  await expect(D).toContainText('+1');
  await expect(page.getByTestId('demo-dss-hybrid')).toContainText('89.48');

  await page.getByRole('button', { name: 'No robotics kits at the hybrid venue' }).click();
  await expect(page.getByRole('button', { name: 'No robotics kits at the hybrid venue' })).toHaveAttribute('aria-pressed', 'true');
  await expect(outcome).toContainText('Decentralised local delivery');

  await page.getByRole('button', { name: 'Lead expert unavailable' }).click();
  await expect(outcome).toContainText('Provisional');

  // Persistence: the change survives a reload.
  await page.reload();
  await expect(page.getByRole('button', { name: 'Lead expert unavailable' })).toHaveAttribute('aria-pressed', 'true');

  await page.getByRole('button', { name: 'Reset demo' }).first().click();
  await expect(D).toContainText('120');
  await expect(outcome).toContainText('Hybrid delivery');
  await expect(page.getByTestId('demo-dss-hybrid')).toContainText('90.83');
  await expect(page.getByRole('button', { name: 'Submit this demo request' })).toBeVisible();
});

test('DEMO-E2E-02 the demo change is reflected in the Delivery Planner', async ({ page }) => {
  await page.goto('/demo');
  await page.getByRole('button', { name: 'Hybrid venue is 60 min away' }).click();
  await page.goto('/insights/planner');
  await expect(page.getByTestId('dss-hybrid')).toHaveText('67.50');
  await page.getByRole('button', { name: 'Reset to reference scenario' }).click();
  await expect(page.getByTestId('dss-hybrid')).toHaveText('90.83');
});

test('DEMO-E2E-03 Arabic demo renders RTL with live values', async ({ page }) => {
  await page.goto('/demo');
  await page.getByRole('button', { name: /Language/ }).click();
  await expect(page.locator('html')).toHaveAttribute('dir', 'rtl');
  await expect(page.locator('main h1')).toHaveText('من طلب واحد إلى خطة تنفيذ');
  await expect(page.getByTestId('demo-dss-hybrid')).toContainText('90.83');
});

test('DEMO-E2E-04 direct navigation to /demo works and has no console errors', async ({ page }) => {
  const errors: string[] = [];
  page.on('console', (m) => m.type() === 'error' && errors.push(m.text()));
  await page.goto('/demo');
  await expect(page.locator('main h1')).toBeVisible();
  expect(errors).toEqual([]);
});
