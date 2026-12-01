// Lives in the docs app (not next to the block) because registry/ ships inside the CLI tarball.
// Imports the staged copy (pnpm pretest), laid out the way the CLI installs blocks next to their components.
// Mobile drawer behaviour is covered by the Playwright responsive e2e (apps/docs/e2e).
import { OverlayContainer } from '@angular/cdk/overlay';
import { Component } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { expectNoA11yViolations } from '../../../../../../../packages/ui/src/testing/axe-a11y';
import { DashboardShellComponent } from '../../../../registry-stage/dashboard-shell';

@Component({
  imports: [DashboardShellComponent],
  template: `
    <sanring-dashboard-shell brand="Acme Inc" activeNav="Customers" [breadcrumbs]="['Workspace', 'Customers']">
      <h1>Customers</h1>
    </sanring-dashboard-shell>
  `,
})
class ShellHost {}

// axe-core is slow under jsdom when the whole suite runs in parallel.
describe('dashboard-shell block', { timeout: 30_000 }, () => {
  let overlay: OverlayContainer;

  afterEach(() => overlay?.ngOnDestroy());

  async function setup() {
    // The breadcrumb links use routerLink, as in any routed app that hosts the shell.
    TestBed.configureTestingModule({ providers: [provideRouter([])] });
    const fixture = TestBed.createComponent(ShellHost);
    fixture.detectChanges();
    await fixture.whenStable();
    fixture.detectChanges();
    overlay = TestBed.inject(OverlayContainer);
    return { fixture, el: fixture.nativeElement as HTMLElement };
  }

  it('renders the sidebar, header, breadcrumb and projected content', async () => {
    const { el } = await setup();
    expect(el.querySelector('sanring-sidebar')?.getAttribute('aria-label')).toBe('Sidebar');
    expect(el.querySelector('header')).toBeTruthy();
    expect(el.querySelector('header [aria-label="Toggle sidebar"]')).toBeTruthy();

    const crumbs = el.querySelector('sanring-breadcrumb');
    expect(crumbs?.getAttribute('aria-label')).toBe('breadcrumb');
    expect(crumbs?.querySelector('[aria-current="page"]')?.textContent?.trim()).toBe('Customers');

    expect(el.querySelector('h1')?.textContent).toBe('Customers');
  });

  it('lists the nav items and marks the active one', async () => {
    const { el } = await setup();
    const links = [...el.querySelectorAll<HTMLAnchorElement>('sanring-sidebar-menu a')];
    expect(links.map((a) => a.querySelector('span.truncate')?.textContent)).toEqual(['Overview', 'Customers', 'Settings']);
    expect(links[1].querySelector('sanring-sidebar-menu-badge')?.textContent?.trim()).toBe('12');
    const active = links.filter((a) => a.getAttribute('aria-current') === 'page');
    expect(active.map((a) => a.textContent)).toEqual([expect.stringContaining('Customers')]);
  });

  it('opens the user menu from the sidebar footer', async () => {
    const { fixture, el } = await setup();
    const trigger = el.querySelector('sanring-sidebar-footer [sanringDropdownMenuTrigger]') as HTMLButtonElement;
    expect(trigger.textContent).toContain('Ada Lovelace');
    trigger.click();
    fixture.detectChanges();
    await fixture.whenStable();
    fixture.detectChanges();
    expect(trigger.getAttribute('aria-expanded')).toBe('true');
    const items = [...overlay.getContainerElement().querySelectorAll('[role="menuitem"]')];
    expect(items.map((i) => i.textContent?.trim())).toEqual(['Settings', 'Log out']);
  });

  it('has no axe violations', async () => {
    await expectNoA11yViolations((await setup()).el);
  });
});
