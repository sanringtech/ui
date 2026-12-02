import { expect, type Locator, type Page } from '@playwright/test';

/**
 * First paint of a route can be slow under `ng serve` + `fullyParallel`: every
 * docs route is a lazy `loadComponent`, and its chunk may still be compiling
 * when the shell is already up. This is a navigation budget, not an assertion
 * budget — keep it in line with other first-paint waits.
 */
export const ROUTE_READY_TIMEOUT = 30_000;

/**
 * Navigates and waits until the routed page is actually rendered (its `h1`, or
 * `ready` when given) and web fonts have settled, so layout/screenshot checks
 * are not racing the lazy chunk or typography swaps.
 */
export async function gotoReady(
  page: Page,
  route: string,
  ready: Locator = page.locator('h1'),
): Promise<void> {
  await page.goto(route, { waitUntil: 'load' });
  await expect(ready).toBeVisible({ timeout: ROUTE_READY_TIMEOUT });
  await waitForFonts(page);
}

export async function waitForFonts(page: Page): Promise<void> {
  await page.evaluate(() => document.fonts.ready.then(() => undefined));
}

/**
 * Resolves after two animation frames. The docs app is zoneless, so change
 * detection after a click runs on a later frame; two frames guarantee any
 * scheduled render has been flushed.
 */
export async function nextRender(page: Page): Promise<void> {
  await page.evaluate(
    () =>
      new Promise<void>((resolve) =>
        requestAnimationFrame(() => requestAnimationFrame(() => resolve())),
      ),
  );
}
