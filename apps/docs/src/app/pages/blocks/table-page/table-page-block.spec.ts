// Lives in the docs app (not next to the block) because registry/ ships inside the CLI tarball.
// Imports the staged copy (pnpm pretest), laid out the way the CLI installs blocks next to their components.
import { OverlayContainer } from '@angular/cdk/overlay';
import { type ComponentFixture, TestBed } from '@angular/core/testing';
import { expectNoA11yViolations } from '../../../../../../../packages/ui/src/testing/axe-a11y';
import { TablePageComponent } from '../../../../registry-stage/table-page';

// axe-core is slow under jsdom when the whole suite runs in parallel.
describe('table-page block', { timeout: 30_000 }, () => {
  let overlay: OverlayContainer;

  afterEach(() => overlay?.ngOnDestroy());

  async function setup() {
    const fixture = TestBed.createComponent(TablePageComponent);
    fixture.detectChanges();
    await fixture.whenStable();
    fixture.detectChanges();
    overlay = TestBed.inject(OverlayContainer);
    return { fixture, el: fixture.nativeElement as HTMLElement };
  }

  async function settle(fixture: ComponentFixture<TablePageComponent>) {
    fixture.detectChanges();
    await fixture.whenStable();
    fixture.detectChanges();
  }

  const bodyRows = (el: HTMLElement) => [...el.querySelectorAll('tbody tr')];
  const invoiceIds = (el: HTMLElement) => bodyRows(el).map((r) => r.querySelectorAll('td')[1].textContent?.trim());

  it('renders a headed table with the first page of rows', async () => {
    const { el } = await setup();
    expect(el.querySelector('h1')?.textContent).toBe('Invoices');
    const headers = [...el.querySelectorAll('thead th')].map((th) => th.textContent?.trim());
    expect(headers.slice(1, 5)).toEqual(['Invoice', 'Customer', 'Status', 'Amount']);
    expect(invoiceIds(el)).toEqual(['INV-001', 'INV-002', 'INV-003', 'INV-004']);
    expect(bodyRows(el)[0].textContent).toContain('$2,400.00');
  });

  it('labels the selection checkboxes and row action buttons', async () => {
    const { el } = await setup();
    expect(el.querySelector('thead [role="checkbox"]')?.getAttribute('aria-label')).toBe('Select all visible invoices');
    expect(bodyRows(el)[0].querySelector('[role="checkbox"]')?.getAttribute('aria-label')).toBe('Select INV-001');
    expect(bodyRows(el)[0].querySelector('[sanringDropdownMenuTrigger]')?.getAttribute('aria-label')).toBe('Actions for INV-001');
    expect(el.querySelector('thead th:last-child')?.textContent?.trim()).toBe('Actions');
    expect(el.querySelector('[sanringSelectTrigger]')?.getAttribute('aria-label')).toBe('Filter by status');
  });

  it('paginates through a labelled pagination nav', async () => {
    const { fixture, el } = await setup();
    const nav = el.querySelector('[role="navigation"][aria-label="Pagination"]');
    expect(nav).toBeTruthy();
    const next = [...nav!.querySelectorAll<HTMLElement>('[aria-label]')].find((b) =>
      /next/i.test(b.getAttribute('aria-label') ?? ''),
    )!;
    next.click();
    await settle(fixture);
    expect(invoiceIds(el)).toEqual(['INV-005']);
  });

  it('filters rows by the search box', async () => {
    const { fixture, el } = await setup();
    const search = el.querySelector('input[type="search"]') as HTMLInputElement;
    const label = el.querySelector(`label[for="${search.id}"]`);
    expect(label?.textContent?.trim()).toBe('Search');
    search.value = 'contoso';
    search.dispatchEvent(new Event('input'));
    await settle(fixture);
    expect(invoiceIds(el)).toEqual(['INV-002']);
  });

  it('selecting the header checkbox selects every visible row', async () => {
    const { fixture, el } = await setup();
    (el.querySelector('thead [role="checkbox"]') as HTMLElement).click();
    await settle(fixture);
    const rowBoxes = bodyRows(el).map((r) => r.querySelector('[role="checkbox"]')?.getAttribute('aria-checked'));
    expect(rowBoxes).toEqual(['true', 'true', 'true', 'true']);
  });

  it('deletes a row from its actions menu', async () => {
    const { fixture, el } = await setup();
    (bodyRows(el)[0].querySelector('[sanringDropdownMenuTrigger]') as HTMLElement).click();
    await settle(fixture);
    const remove = [...overlay.getContainerElement().querySelectorAll<HTMLElement>('[role="menuitem"]')].find(
      (i) => i.textContent?.trim() === 'Delete' && i.closest('[data-visible="true"]'),
    )!;
    remove.click();
    await settle(fixture);
    expect(invoiceIds(el)).toEqual(['INV-002', 'INV-003', 'INV-004', 'INV-005']);
  });

  it('has no axe violations', async () => {
    await expectNoA11yViolations((await setup()).el);
  });
});
