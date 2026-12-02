import { expect, test, type Page } from '@playwright/test';
import axe from 'axe-core';
import { gotoReady, nextRender } from './support/page-ready';

async function expectNoAxeViolations(page: Page, selector: string) {
  await page.addScriptTag({ content: axe.source });
  const violations = await page.evaluate(async (sel) => {
    const root = document.querySelector(sel);
    if (!root) throw new Error(`Missing ${sel}`);
    const axeApi = (
      window as Window & {
        axe: {
          run: (
            context: Element,
            options: object,
          ) => Promise<{
            violations: Array<{ id: string; help: string; nodes: Array<{ target: string[] }> }>;
          }>;
        };
      }
    ).axe;
    const results = await axeApi.run(root, {
      runOnly: { type: 'tag', values: ['wcag2a', 'wcag2aa'] },
    });
    return results.violations.map((v) => ({
      id: v.id,
      help: v.help,
      targets: v.nodes.map((n) => n.target),
    }));
  }, selector);
  expect(violations, JSON.stringify(violations, null, 2)).toEqual([]);
}

test.describe('org-chart block', () => {
  test('renders chart cards, pans/zooms, and syncs tree selection', async ({ page }) => {
    // The first preview has the tree directory; the second is canvas-only (showTree=false).
    const previews = page.getByRole('group', { name: 'Preview' });
    const preview = previews.first();
    const card = preview.locator('[data-org-card="quin"]');

    // Wait for an actual chart card, not just "Ada Lin": on desktop the directory tree renders a
    // button with that name from the people data before the ELK worker has produced a layout,
    // and the Fit/+/− toolbar is already shown over the loading skeleton.
    await gotoReady(page, '/blocks/org-chart', card);

    // A user Fit wins over the component's pending initial fit, so after it (and the render it
    // schedules) zoom no longer changes on its own.
    await preview.getByRole('button', { name: 'Fit' }).click();
    await nextRender(page);

    const zoomLabel = preview.locator('sanring-org-chart').getByText(/^\s*\d+%\s*$/);
    const zoomPercent = async () => Number((await zoomLabel.textContent())?.replace(/\D/g, ''));
    const cardWidth = async () => (await card.boundingBox())?.width ?? 0;
    const fittedZoom = await zoomPercent();
    const fittedWidth = await cardWidth();
    expect(fittedZoom).toBeGreaterThan(0);
    expect(fittedWidth).toBeGreaterThan(0);

    await preview.getByRole('button', { name: '+' }).click();
    await expect.poll(zoomPercent).toBeGreaterThan(fittedZoom);
    await expect.poll(cardWidth).toBeGreaterThan(fittedWidth);

    // The directory is hidden below the `sm` breakpoint (640px) by design.
    if ((page.viewportSize()?.width ?? 0) >= 640) {
      const directory = preview.getByRole('tree', { name: 'People' });
      await expect(directory).toBeVisible();
      await directory.getByRole('treeitem', { name: /Quin Fang/i }).click();
      await expect(preview.locator('[data-org-card="quin"][data-selected="true"]')).toBeVisible();
      await expect(preview.locator('[data-org-card="quin"]')).toBeFocused();
    }

    await expect(previews.nth(1).locator('sanring-org-chart')).toBeVisible();
    await expect(previews.nth(1).getByRole('tree')).toHaveCount(0);

    await expectNoAxeViolations(page, 'sanring-org-chart');
  });
});

test.describe('org-chart block at 375px', () => {
  test.use({ viewport: { width: 375, height: 812 } });

  test('fits at a readable zoom and every card can be clicked', async ({ page }) => {
    const preview = page.getByRole('group', { name: 'Preview' }).first();
    const chart = preview.locator('sanring-org-chart');
    await gotoReady(page, '/blocks/org-chart', preview.locator('[data-org-card="cora"]'));

    const zoomLabel = chart.getByText(/^\s*\d+%\s*$/);
    const zoomPercent = async () => Number((await zoomLabel.textContent())?.replace(/\D/g, ''));
    await expect.poll(zoomPercent).toBeGreaterThanOrEqual(75);

    // Cora and Gus start on screen; Quin sits past the right edge and must be scrolled to.
    for (const [id, name] of [
      ['cora', /Cora Wu/],
      ['gus', /Gus Lee/],
      ['quin', /Quin Fang/],
    ] as const) {
      await chart.getByRole('button', { name }).click();
      await expect(chart.locator(`[data-org-card="${id}"]`)).toHaveAttribute('data-selected', 'true');
    }

    const viewport = await chart.locator('.cursor-grab').boundingBox();
    const quin = await chart.locator('[data-org-card="quin"]').boundingBox();
    expect(viewport && quin).toBeTruthy();
    expect(quin!.x).toBeGreaterThanOrEqual(viewport!.x);
    expect(quin!.x + quin!.width).toBeLessThanOrEqual(viewport!.x + viewport!.width + 1);
  });
});
