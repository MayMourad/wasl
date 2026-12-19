import { expect, test, type Page } from '@playwright/test';

/**
 * Browser acceptance tests. IDs E2E-xx; the QA-xx in each title is the
 * acceptance criterion from the WASL Master Report (Appendix D) that the test exercises.
 */

const ROUTES = [
  '/',
  '/about',
  '/discover',
  '/discover/request',
  '/connect',
  '/labs',
  '/hubs',
  '/insights',
  '/insights/demand',
  '/insights/accessibility',
  '/insights/planner',
  '/insights/evidence',
  '/insights/impact',
  '/profile',
  '/admin',
];

async function fresh(page: Page, path = '/') {
  await page.goto(path);
  await page.evaluate(() => localStorage.clear());
  await page.goto(path);
}

async function submitRequest(page: Page, community = 'MZ') {
  await page.goto('/discover/request');
  await page.getByRole('radio', { name: 'Applied AI & Robotics' }).check();
  await page.locator('#fld-communityId').selectOption(community);
  await page.locator('#fld-grade').selectOption('10');
  await page.getByRole('checkbox', { name: 'In person' }).check();
  await page.getByRole('checkbox', { name: 'Weekday afternoon' }).check();
  await page.getByRole('button', { name: 'Submit request' }).click();
  await expect(page.getByRole('heading', { name: 'Request recorded' })).toBeVisible();
}

test('E2E-01 every route renders without console errors; no password fields (QA-14)', async ({ page }) => {
  const errors: string[] = [];
  page.on('pageerror', (e) => errors.push(e.message));
  page.on('console', (m) => m.type() === 'error' && errors.push(m.text()));
  await fresh(page);
  for (const r of ROUTES) {
    await page.goto(r);
    await expect(page.locator('main h1').first()).toBeVisible();
    await expect(page.locator('input[type=password]')).toHaveCount(0);
  }
  await page.goto('/no-such-page');
  await expect(page.locator('main h1')).toBeVisible();
  expect(errors).toEqual([]);
});

test('E2E-02 reference planner scenario matches the specification (QA-09, ENG-06..10)', async ({ page }) => {
  await fresh(page, '/insights/planner');
  await expect(page.getByTestId('dss-centralised')).toHaveText('66.75');
  await expect(page.getByTestId('dss-local')).toHaveText('85.65');
  await expect(page.getByTestId('dss-hybrid')).toHaveText('90.83');
  await expect(page.getByTestId('compare-hybrid')).toContainText('#1');
  await expect(page.getByTestId('compare-local')).toContainText('28.33%');
  await expect(page.getByTestId('compare-hybrid')).toContainText('35.00%');
  await expect(page.getByTestId('compare-centralised')).toContainText('18 of 30');
  await expect(page.getByTestId('reasons')).toContainText('DSS = 0.45 × 93.33 + 0.30 × 85.00 + 0.25 × 93.33 = 90.83');
  await expect(page.getByTestId('reasons')).toContainText('CES = 100 × min(65 ÷ 69.64, 1) = 93.33');
  await expect(page.locator('#step-explanation a[href^="/insights/evidence#"]').first()).toBeVisible();
});

test('E2E-03 editing an assumption re-ranks instantly; reset restores (QA-05)', async ({ page }) => {
  await fresh(page, '/insights/planner');
  await page.getByRole('tab', { name: 'Scoring policy' }).click();
  await page.locator('#ref').fill('1');
  await expect(page.getByTestId('dss-hybrid')).not.toHaveText('90.83');
  await page.getByRole('button', { name: 'Reset to reference scenario' }).click();
  await expect(page.getByTestId('dss-hybrid')).toHaveText('90.83');
  await page.getByRole('tab', { name: 'Costs' }).click();
  await page.locator('#cost-centralised-learnerTransportAed').fill('0');
  await expect(page.getByTestId('dss-centralised')).not.toHaveText('66.75');
});

test('E2E-04 adding a costly alternative does not change existing scores (regression)', async ({ page }) => {
  await fresh(page, '/insights/planner');
  await page.getByRole('button', { name: 'Add a costly test alternative' }).click();
  await expect(page.getByTestId('candidates')).toContainText('ALT-C-1');
  await expect(page.getByTestId('dss-centralised')).toHaveText('66.75');
  await expect(page.getByTestId('dss-hybrid')).toHaveText('90.83');
  await page.getByRole('button', { name: /Remove test alternatives/ }).click();
  await expect(page.getByTestId('candidates')).not.toContainText('ALT-C-1');
});

test('E2E-05 no feasible delivery scenario is reported, never ranked (QA-18, ENG-20)', async ({ page }) => {
  await fresh(page, '/insights/planner');
  await page.getByRole('tab', { name: 'Access & schedule' }).click();
  const panel = page.getByRole('tabpanel');
  for (const name of ['Weekday afternoon', 'Extended school day', 'Weekend', 'Evening']) {
    const matches = panel.getByRole('checkbox', { name });
    const n = await matches.count();
    for (let i = 0; i < n; i++) {
      const cb = matches.nth(i);
      if (await cb.isChecked()) await cb.uncheck();
    }
  }
  await expect(page.getByText('No feasible delivery scenario').first()).toBeVisible();
  await expect(page.getByTestId('candidates')).not.toContainText('Ranked — feasible within model');
});

test('E2E-06 new request updates totals; duplicates do not inflate demand (QA-01, QA-16)', async ({ page }) => {
  await fresh(page, '/insights');
  await expect(page.locator('.kpis .kpi').first()).toContainText('120');
  await submitRequest(page);
  await page.goto('/insights');
  await expect(page.locator('.kpis .kpi').first()).toContainText('121');
  await submitRequest(page);
  await expect(page.getByText('it was updated, not double-counted')).toBeVisible();
  await page.goto('/insights');
  await expect(page.locator('.kpis .kpi').first()).toContainText('121');
});

test('E2E-07 refresh preserves demo request and planner state (QA-10)', async ({ page }) => {
  await fresh(page, '/');
  await submitRequest(page, 'LIW');
  await page.goto('/insights/planner');
  await page.getByRole('button', { name: 'Add a costly test alternative' }).click();
  await page.reload();
  await expect(page.getByTestId('candidates')).toContainText('ALT-C-1');
  await page.goto('/profile');
  await page.reload();
  await expect(page.locator('main')).toContainText('Applied AI & Robotics');
  await expect(page.locator('main')).toContainText('Liwa');
});

test('E2E-08 community change updates group and access analysis (QA-02)', async ({ page }) => {
  await fresh(page, '/insights/accessibility');
  await page.locator('#acc-group').selectOption('LIW');
  await expect(page.locator('main')).toContainText('of 16');
  await page.goto('/insights/planner');
  await expect(page.locator('#group-select')).toHaveValue('LIW');
});

test('E2E-09 Arabic switches to RTL with translated controls (QA-12)', async ({ page }) => {
  await fresh(page, '/');
  await page.getByRole('button', { name: /Language/ }).click();
  await expect(page.locator('html')).toHaveAttribute('dir', 'rtl');
  await expect(page.locator('html')).toHaveAttribute('lang', 'ar');
  await page.goto('/insights/demand');
  await expect(page.locator('html')).toHaveAttribute('dir', 'rtl');
  await expect(page.locator('main h1')).toHaveText('الطلب والإنصاف');
  await page.goto('/insights/planner');
  await expect(page.getByRole('tab', { name: 'التكاليف' })).toBeVisible();
});

test('E2E-10 smaller underserved community outranks larger one; unknown → review (QA-07, QA-22)', async ({ page }) => {
  await fresh(page, '/insights/demand');
  const rows = page.locator('table:has(caption) tbody tr');
  await expect(rows.filter({ hasText: 'Al Sila' })).toHaveCount(1);
  const text = await rows.allInnerTexts();
  const sila = text.findIndex((r) => r.includes('Al Sila'));
  const liwa = text.findIndex((r) => r.includes('Liwa'));
  expect(sila).toBeGreaterThanOrEqual(0);
  expect(sila).toBeLessThan(liwa);
  await expect(page.locator('main')).toContainText('Evidence review');
});

test('E2E-11 simulated data is visibly marked; no confirmed partners (QA-13, QA-23)', async ({ page }) => {
  await fresh(page, '/');
  for (const r of ['/connect', '/labs', '/hubs', '/insights', '/insights/demand']) {
    await page.goto(r);
    await expect(page.locator('main .b-simulated').first()).toBeVisible();
  }
  await page.goto('/connect');
  await expect(page.locator('main')).toContainText('Demonstration only');
  await expect(page.locator('main')).not.toContainText(/confirmed partner/i);
});

test('E2E-12 role switch is labelled as a demonstration, not security (QA-14)', async ({ page }) => {
  await fresh(page, '/insights');
  await expect(page.getByText('Role switching is a demonstration aid, not security.')).toBeVisible();
  await page.getByRole('button', { name: 'Switch to regional decision-maker' }).click();
  await expect(page.getByText('Role switching is a demonstration aid, not security.')).toHaveCount(0);
});

test('E2E-13 evidence links resolve; restricted source flagged (QA-21)', async ({ page }) => {
  await fresh(page, '/insights/evidence#S15');
  await expect(page.locator('#src-S15')).toBeVisible();
  await expect(page.locator('#src-S05')).toContainText('do not redistribute');
});

test('E2E-14 reset requires confirmation and clears only demo changes (QA-25)', async ({ page }) => {
  await fresh(page, '/');
  await submitRequest(page);
  await page.goto('/insights/planner');
  await page.getByRole('button', { name: 'Add a costly test alternative' }).click();
  await page.goto('/admin');
  await page.getByRole('button', { name: 'Reset demonstration' }).click();
  await expect(page.getByText('Reset all demonstration changes in this browser?')).toBeVisible();
  await page.getByRole('alertdialog').getByRole('button', { name: 'Reset demonstration' }).click();
  await expect(page.getByText('Demonstration state reset.')).toBeVisible();
  await page.goto('/insights');
  await expect(page.locator('.kpis .kpi').first()).toContainText('120');
  await page.goto('/insights/planner');
  await expect(page.getByTestId('candidates')).not.toContainText('ALT-C-1');
  await expect(page.getByTestId('dss-hybrid')).toHaveText('90.83');
});

test('E2E-15 corrupt saved state recovers safely', async ({ page }) => {
  await page.goto('/');
  await page.evaluate(() => localStorage.setItem('wasl.demo.v1', '{not json'));
  await page.goto('/insights/planner');
  await expect(page.getByTestId('dss-hybrid')).toHaveText('90.83');
});

test('E2E-16 360 / 768 / 1440 px layouts have no horizontal overflow (QA-11)', async ({ page }) => {
  await fresh(page, '/');
  for (const width of [360, 768, 1440]) {
    await page.setViewportSize({ width, height: 900 });
    for (const r of ['/', '/insights/planner', '/insights/demand', '/hubs', '/discover/request', '/connect']) {
      await page.goto(r);
      await expect(page.locator('main h1').first()).toBeVisible();
      const overflow = await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
      expect(overflow, `${r} @ ${width}px`).toBeLessThanOrEqual(1);
    }
  }
});

test('E2E-17 core workflow works with all external network blocked and reduced motion (QA-15, QA-24)', async ({ page }) => {
  // Offline check applies to a locally served build: against a remote deployment, the app host itself is "external".
  test.skip(!!process.env.WASL_BASE_URL, 'offline test runs against the local build only');
  const external: string[] = [];
  await page.route('**/*', (route) => {
    const u = new URL(route.request().url());
    if (u.hostname === 'localhost' || u.hostname === '127.0.0.1') return route.continue();
    external.push(u.href);
    return route.abort();
  });
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await fresh(page, '/hubs');
  await expect(page.getByRole('group', { name: /map/i })).toBeVisible();
  await page.goto('/insights/planner');
  await expect(page.getByTestId('dss-hybrid')).toHaveText('90.83');
  expect(external).toEqual([]);
});

test('E2E-18 robot arm simulation is labelled and interactive', async ({ page }) => {
  await fresh(page, '/labs');
  await expect(page.getByText('SIMULATION', { exact: true })).toBeVisible();
  const before = await page.locator('.sim [aria-live]').innerText();
  await page.locator('#sim-s').fill('90');
  await expect(page.locator('.sim [aria-live]')).not.toHaveText(before);
});
