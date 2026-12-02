import { expect, test } from '@playwright/test';
import { gotoReady, nextRender } from './support/page-ready';

test.describe('otp-input', () => {
  test('keeps every digit when a code is typed one key at a time', async ({ page }) => {
    await gotoReady(page, '/components/otp-input');

    const otp = page.locator('sanring-otp-input').first();
    const input = otp.locator('input');
    const slots = otp.locator('[data-otp-slot]');
    await otp.scrollIntoViewIfNeeded();

    // A click lands on the middle of the field (slot 3 of 6); typing must still start at slot 1.
    await input.click();
    await page.keyboard.type('123456', { delay: 200 });
    await nextRender(page);

    await expect(slots).toHaveText(['1', '2', '3', '4', '5', '6']);
    await expect(input).toHaveValue('123456');

    await page.keyboard.press('Backspace');
    await page.keyboard.press('Backspace');
    await nextRender(page);
    await expect(slots).toHaveText(['1', '2', '3', '4', '', '']);
    await expect(input).toHaveValue('1234');

    await page.keyboard.type('78', { delay: 100 });
    await nextRender(page);
    await expect(slots).toHaveText(['1', '2', '3', '4', '7', '8']);
    await expect(input).toHaveValue('123478');
  });
});
