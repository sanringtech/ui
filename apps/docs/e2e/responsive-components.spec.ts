import { expect, type Page, test } from '@playwright/test';

const VIEWPORT = { width: 375, height: 812 };

async function expectNoHorizontalOverflow(page: Page): Promise<void> {
  const { scrollWidth, clientWidth } = await page.evaluate(() => ({
    scrollWidth: document.documentElement.scrollWidth,
    clientWidth: document.documentElement.clientWidth,
  }));
  expect(scrollWidth).toBeLessThanOrEqual(clientWidth);
}

async function expectWithinViewport(page: Page, selector = '[role="dialog"]'): Promise<void> {
  const panel = page.locator(selector).last();
  await expect(panel).toBeVisible();
  // Poll: sheet/drawer panels slide in, so the first measurement may be mid-animation.
  await expect
    .poll(async () => {
      const box = await panel.boundingBox();
      if (!box) return 'no box';
      const fits =
        box.x >= -0.5 &&
        box.y >= -0.5 &&
        box.x + box.width <= VIEWPORT.width + 0.5 &&
        box.y + box.height <= VIEWPORT.height + 0.5;
      return fits ? 'fits' : JSON.stringify(box);
    })
    .toBe('fits');
}

test.describe('responsive components (375x812)', () => {
  test.use({ viewport: VIEWPORT });

  test('dashboard-shell block: no horizontal overflow and the sidebar drawer opens/closes', async ({
    page,
  }) => {
    await page.goto('/blocks/dashboard-shell');
    await expect(page.locator('h1')).toBeVisible();
    await expectNoHorizontalOverflow(page);

    const trigger = page.getByRole('button', { name: 'Toggle sidebar' }).first();
    await expect(trigger).toBeVisible();
    await trigger.click();

    const drawer = page.getByRole('dialog');
    await expect(drawer).toBeVisible();
    await expectWithinViewport(page);

    await page.keyboard.press('Escape');
    await expect(drawer).toBeHidden();
    await expectNoHorizontalOverflow(page);
  });

  test('sidebar docs page has no horizontal overflow', async ({ page }) => {
    await page.goto('/components/sidebar');
    await expect(page.locator('h1')).toBeVisible();
    await expectNoHorizontalOverflow(page);
  });

  test('calendar docs page has no horizontal overflow from long tab labels', async ({ page }) => {
    await page.goto('/components/calendar');
    await expect(page.locator('h1')).toBeVisible();
    await expect(page.getByRole('tab', { name: /Sunday-first/ })).toBeVisible();
    await expectNoHorizontalOverflow(page);
  });

  test('dialog demo fits within the viewport', async ({ page }) => {
    await page.goto('/components/dialog');
    await page.getByRole('button', { name: 'Open dialog' }).first().click();
    await expectWithinViewport(page);

    await page.keyboard.press('Escape');
    await expect(page.getByRole('dialog')).toBeHidden();

    // Tall content scrolls inside the panel instead of overflowing the viewport.
    await page.getByRole('button', { name: 'Sticky Footer' }).first().click();
    await expectWithinViewport(page);
  });

  test('sheet demos fit within the viewport', async ({ page }) => {
    await page.goto('/components/sheet');

    for (const name of ['Open Sheet', 'Top', 'Right']) {
      await page.getByRole('button', { name, exact: true }).first().click();
      await expectWithinViewport(page);
      await page.keyboard.press('Escape');
      await expect(page.getByRole('dialog')).toBeHidden();
    }
  });
});
