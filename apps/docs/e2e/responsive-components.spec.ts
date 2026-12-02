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

  test('pagination: paginator wraps inside its preview and the page-size listbox stays on screen', async ({
    page,
  }) => {
    await page.goto('/components/pagination');
    await expect(page.locator('h1')).toBeVisible();
    await expect(page.locator('sanring-paginator').first()).toBeVisible();

    // The page itself may clip, so also check each paginator fits its own container.
    const overflowing = await page.evaluate(() =>
      [...document.querySelectorAll('sanring-paginator')].filter(
        (el) =>
          el.getBoundingClientRect().right > el.parentElement!.getBoundingClientRect().right + 0.5,
      ).length,
    );
    expect(overflowing).toBe(0);

    const trigger = page.getByRole('combobox', { name: /Rows per page/i }).first();
    await trigger.scrollIntoViewIfNeeded();
    await trigger.click();
    await expect(page.getByRole('listbox')).toBeVisible();
    await expectWithinViewport(page, '[role="listbox"]');
    await expectNoHorizontalOverflow(page);
  });

  test('announcement-banner: card stays inside its preview and dismiss works with a normal click', async ({
    page,
  }) => {
    await page.goto('/blocks/announcement-banner');
    const dismiss = page.getByRole('button', { name: 'Dismiss announcement' }).first();
    await dismiss.scrollIntoViewIfNeeded();
    await expectWithinViewport(page, '[data-testid="announcement-dismiss"]');

    const frame = await page.getByTestId('announcement-preview-frame').boundingBox();
    const card = await page.getByTestId('announcement-banner').first().boundingBox();
    expect(card!.x).toBeGreaterThanOrEqual(frame!.x);
    expect(card!.x + card!.width).toBeLessThanOrEqual(frame!.x + frame!.width + 0.5);

    await dismiss.click();
    await expect(page.getByTestId('announcement-banner')).toHaveCount(0);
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
