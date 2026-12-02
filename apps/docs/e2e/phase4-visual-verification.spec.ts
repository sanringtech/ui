import { expect, test, type Page } from '@playwright/test';
import { gotoReady, waitForFonts } from './support/page-ready';

const LONG_FORM_ROUTES = ['/introduction', '/cli', '/registry', '/mcp', '/theming'];
const COMPONENT_ROUTES = ['/components/button', '/components/dialog', '/components/table'];
const REPRESENTATIVE_ROUTES = ['/', ...LONG_FORM_ROUTES, ...COMPONENT_ROUTES];

async function expectNoPageOverflow(page: Page) {
  const result = await page.evaluate(() => ({
    scrollWidth: document.documentElement.scrollWidth,
    clientWidth: document.documentElement.clientWidth,
  }));
  expect(
    result.scrollWidth,
    `horizontal overflow: ${result.scrollWidth}px > ${result.clientWidth}px`,
  ).toBeLessThanOrEqual(result.clientWidth);
}

const slug = (route: string) => (route === '/' ? 'home' : route.slice(1).replaceAll('/', '-'));

// Screenshots go to /tmp for manual review; they are diagnostics, not baselines.
//
// One test per route: each navigation can legitimately take seconds under `ng serve` while the
// lazy route chunk compiles, so looping several routes inside one test made them share a single
// test-timeout budget. `default` mode keeps these in one worker, in order (same load profile as
// before), without `serial` mode's skip-everything-after-the-first-failure.
test.describe('Phase 4 visual verification', () => {
  test.describe.configure({ mode: 'default' });

  for (const route of REPRESENTATIVE_ROUTES) {
    test(`captures ${route} in light theme and checks layout width`, async ({ page }) => {
      await gotoReady(page, route);
      await expectNoPageOverflow(page);
      await page.screenshot({ path: `/tmp/sanring-phase4-light-${slug(route)}.png` });
    });
  }

  test('captures the home dark theme without clipping', async ({ page }) => {
    await gotoReady(page, '/');
    await page.getByRole('button', { name: 'Dark theme' }).click();
    await expect(page.locator('html')).toHaveAttribute('data-theme', 'dark');
    await page.waitForTimeout(150);
    await expectNoPageOverflow(page);
    await page.screenshot({ path: '/tmp/sanring-phase4-dark-home.png' });
  });

  for (const route of COMPONENT_ROUTES) {
    test(`captures ${route} in dark theme`, async ({ page }) => {
      await gotoReady(page, route);
      await page.getByRole('button', { name: 'Dark theme' }).click();
      await expect(page.locator('html')).toHaveAttribute('data-theme', 'dark');
      await waitForFonts(page);
      await expectNoPageOverflow(page);
      await page.screenshot({ path: `/tmp/sanring-phase4-dark-${slug(route)}.png` });
    });
  }

  for (const width of [360, 390]) {
    for (const route of ['/', '/cli', ...COMPONENT_ROUTES]) {
      test(`captures ${route} at ${width}px without overflow`, async ({ page }) => {
        await page.setViewportSize({ width, height: 800 });
        await gotoReady(page, route);
        await expectNoPageOverflow(page);
        await page.screenshot({ path: `/tmp/sanring-phase4-${width}-${slug(route)}.png` });
      });
    }
  }

  test('captures component header, API, and release surfaces', async ({ page }) => {
    await gotoReady(page, '/components/button');

    await page.locator('app-component-page-header').screenshot({
      path: '/tmp/sanring-phase4-component-header.png',
    });
    await page.locator('#basic app-component-page-code-previewer').screenshot({
      path: '/tmp/sanring-phase4-component-previewer.png',
    });
    await page.locator('#api').screenshot({ path: '/tmp/sanring-phase4-component-api.png' });
    await page
      .locator('#recent-changes')
      .screenshot({ path: '/tmp/sanring-phase4-component-recent-changes.png' });
  });

  test('keeps long code lines inside a scrollable code surface', async ({ page }) => {
    // Without the ready wait this could pass vacuously against an empty shell.
    await gotoReady(page, '/cli');
    const uncontainedOverflow = await page.locator('pre, code').evaluateAll((elements) =>
      elements
        .filter((element) => element.scrollWidth > element.clientWidth + 1)
        .filter((element) => {
          let current: HTMLElement | null = element as HTMLElement;
          while (current) {
            const overflowX = getComputedStyle(current).overflowX;
            if (overflowX === 'auto' || overflowX === 'scroll') return false;
            current = current.parentElement;
          }
          return true;
        })
        .map((element) => element.textContent?.slice(0, 80) ?? ''),
    );
    expect(uncontainedOverflow).toEqual([]);
  });
});
