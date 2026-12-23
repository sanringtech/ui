import { expect, test, type Page } from '@playwright/test';
import axe from 'axe-core';
import { gotoReady, nextRender } from './support/page-ready';

async function axeViolations(page: Page, selector: string) {
  await page.addScriptTag({ content: axe.source });
  return page.evaluate(async (target) => {
    const axeApi = (
      window as Window & {
        axe: {
          run: (
            context: Element,
            options: object,
          ) => Promise<{ violations: Array<{ id: string; nodes: Array<{ target: string[] }> }> }>;
        };
      }
    ).axe;
    const node = document.querySelector(target);
    if (!node) throw new Error(`${target} was not rendered`);
    const results = await axeApi.run(node, {
      runOnly: { type: 'tag', values: ['wcag2a', 'wcag2aa'] },
    });
    return results.violations.map((v) => ({ id: v.id, targets: v.nodes.map((n) => n.target) }));
  }, selector);
}

function formatted(date: Date): string {
  const mm = String(date.getMonth() + 1).padStart(2, '0');
  const dd = String(date.getDate()).padStart(2, '0');
  return `${date.getFullYear()}/${mm}/${dd}`;
}

test.describe('date-picker granularity="day"', () => {
  test('renders a day calendar with one tab stop and selects a day', async ({ page }) => {
    await gotoReady(page, '/components/date-picker');
    const demo = page.getByTestId('date-picker-day-demo');
    await demo.scrollIntoViewIfNeeded();

    const picker = demo.locator('sanring-date-picker');
    const calendar = picker.locator('sanring-calendar');
    await expect(calendar).toBeVisible();
    await expect(picker).not.toHaveAttribute('tabindex', /.*/);
    await expect(calendar).toHaveAttribute('tabindex', '0');

    const today = new Date();
    const label = `${today.getFullYear()}-${today.getMonth() + 1}-${today.getDate()}`;
    await calendar.locator(`button[aria-label="${label}"]`).click();
    await nextRender(page);
    await expect(demo).toContainText(
      `${today.getFullYear()}-${String(today.getMonth() + 1).padStart(2, '0')}-${String(today.getDate()).padStart(2, '0')}`,
    );

    expect(await axeViolations(page, '[data-testid="date-picker-day-demo"]')).toEqual([]);
  });
});

test.describe('date-field', () => {
  test('parses typed text on blur and Enter, keeps invalid text with aria-invalid', async ({
    page,
  }) => {
    await gotoReady(page, '/components/date-field');
    const basic = page.getByTestId('date-field-basic');
    await basic.scrollIntoViewIfNeeded();
    const input = page.getByLabel('Visit date').first();

    await expect(input).toHaveAttribute('id', 'date-field-basic');
    const box = await input.boundingBox();
    expect(Math.round(box!.height)).toBe(56);

    await input.fill('2026/2/3');
    await input.press('Tab');
    await expect(input).toHaveValue('2026/02/03');
    await expect(basic).toContainText('2026-02-03');

    await input.fill('2026/02/30');
    await input.press('Enter');
    await expect(input).toHaveValue('2026/02/30');
    await expect(input).toHaveAttribute('aria-invalid', 'true');

    const validation = page.getByTestId('date-field-validation');
    const visit = validation.locator('input');
    const past = new Date();
    past.setDate(past.getDate() - 1);
    await visit.fill(formatted(past));
    await visit.press('Enter');
    await expect(visit).toHaveAttribute('aria-invalid', 'true');
    await expect(validation.locator('#date-field-visit-error')).toHaveText(
      'The date is before the earliest allowed date.',
    );

    expect(await axeViolations(page, '[data-testid="date-field-basic"]')).toEqual([]);
    expect(await axeViolations(page, '[data-testid="date-field-validation"]')).toEqual([]);
  });

  test('calendar dialog: focus on open, arrow keys, Escape returns focus, pick fills input', async ({
    page,
  }) => {
    await gotoReady(page, '/components/date-field');
    const basic = page.getByTestId('date-field-basic');
    await basic.scrollIntoViewIfNeeded();
    const input = basic.locator('input');
    const trigger = basic.getByRole('button', { name: 'Choose date' });

    await input.fill('2026/02/14');
    await input.press('Enter');

    await trigger.click();
    const dialog = page.getByRole('dialog', { name: 'Choose date' });
    await expect(dialog).toBeVisible();
    await expect(dialog).toHaveAttribute('aria-modal', 'true');
    await expect(trigger).toHaveAttribute('aria-expanded', 'true');

    const calendar = dialog.locator('sanring-calendar');
    await expect(calendar).toBeFocused();
    const activeLabel = async () => {
      const id = await calendar.getAttribute('aria-activedescendant');
      return page.locator(`[id="${id}"]`).getAttribute('aria-label');
    };
    expect(await activeLabel()).toBe('2026-2-14');

    await page.keyboard.press('ArrowRight');
    await page.keyboard.press('ArrowDown');
    await nextRender(page);
    expect(await activeLabel()).toBe('2026-2-22');

    expect(await axeViolations(page, '[role="dialog"]')).toEqual([]);

    await page.keyboard.press('Escape');
    await expect(dialog).toBeHidden();
    await expect(trigger).toBeFocused();
    await expect(input).toHaveValue('2026/02/14');

    await trigger.press('Enter');
    await expect(dialog).toBeVisible();
    await page.keyboard.press('ArrowRight');
    await page.keyboard.press('Enter');
    await expect(dialog).toBeHidden();
    await expect(input).toHaveValue('2026/02/15');
    await expect(trigger).toBeFocused();

    await trigger.click();
    await dialog.locator('button[aria-label="2026-2-20"]').click();
    await expect(dialog).toBeHidden();
    await expect(input).toHaveValue('2026/02/20');
  });
});
