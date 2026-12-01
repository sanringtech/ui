// Lives in the docs app (not next to the block) because registry/ ships inside the CLI tarball.
// Imports the staged copy (pnpm pretest), laid out the way the CLI installs blocks next to their components.
import { OverlayContainer } from '@angular/cdk/overlay';
import { Component } from '@angular/core';
import { type ComponentFixture, TestBed } from '@angular/core/testing';
import { expectNoA11yViolations } from '../../../../../../../packages/ui/src/testing/axe-a11y';
import {
  ACCOUNT_MENU_LABELS_EN,
  AccountMenuComponent,
  type AccountMenuUser,
} from '../../../../registry-stage/account-menu';

@Component({
  imports: [AccountMenuComponent],
  template: `
    <sanring-account-menu [user]="user" [accountCenterUrl]="center" [labels]="labels" [languages]="languages"
                          activeLanguage="en" [badgeCount]="badge" (logout)="events.push('logout')"
                          (themeToggle)="events.push('theme')" (languageChange)="events.push('lang:' + $event)" />
  `,
})
class AccountMenuHost {
  user: AccountMenuUser | null = { name: 'Ada Lovelace', email: 'ada@acme.dev' };
  center: string | null = 'https://auth.example.com';
  labels = ACCOUNT_MENU_LABELS_EN;
  languages = [
    { code: 'en', label: 'English' },
    { code: 'zh-Hant', label: '繁體中文' },
  ];
  badge = 0;
  events: string[] = [];
}

// axe-core is slow under jsdom when the whole suite runs in parallel.
describe('account-menu block', { timeout: 30_000 }, () => {
  let overlay: OverlayContainer;

  afterEach(() => overlay?.ngOnDestroy());

  async function setup(patch: Partial<AccountMenuHost> = {}) {
    const fixture = TestBed.createComponent(AccountMenuHost);
    Object.assign(fixture.componentInstance, patch);
    fixture.detectChanges();
    await fixture.whenStable();
    fixture.detectChanges();
    overlay = TestBed.inject(OverlayContainer);
    const trigger = fixture.nativeElement.querySelector('[data-testid="account-menu"]') as HTMLButtonElement;
    return { fixture, trigger, el: fixture.nativeElement as HTMLElement };
  }

  async function open(fixture: ComponentFixture<AccountMenuHost>, trigger: HTMLButtonElement) {
    trigger.click();
    fixture.detectChanges();
    await fixture.whenStable();
    fixture.detectChanges();
    return overlay.getContainerElement().querySelector('[role="menu"]') as HTMLElement;
  }

  it('shows the name, email and initials, with a labelled menu button', async () => {
    const { el, trigger } = await setup();
    expect(el.querySelector('[data-testid="account-name"]')?.textContent).toContain('Ada Lovelace');
    expect(el.querySelector('[data-testid="account-name"]')?.textContent).toContain('ada@acme.dev');
    expect(trigger.getAttribute('aria-label')).toBe('User menu');
    expect(trigger.getAttribute('aria-expanded')).toBe('false');
    expect(trigger.textContent).toContain('AD');
  });

  it('opens a menu with account items, languages, theme and sign out', async () => {
    const { fixture, trigger } = await setup();
    const menu = await open(fixture, trigger);
    expect(trigger.getAttribute('aria-expanded')).toBe('true');
    expect(menu.getAttribute('data-visible')).toBe('true');
    const labels = [...menu.querySelectorAll('[role="menuitem"]')].map((i) => i.textContent?.trim());
    expect(labels).toEqual([
      'Personal settings',
      'Account security',
      'My systems',
      'English',
      '繁體中文',
      'Switch to dark',
      'Sign out',
    ]);
  });

  it('emits theme, language and logout selections', async () => {
    const { fixture, trigger } = await setup();
    const pick = async (testIdOrText: string) => {
      const menu = await open(fixture, trigger);
      const item = [...menu.querySelectorAll<HTMLElement>('[role="menuitem"]')].find(
        (i) => i.dataset['testid'] === testIdOrText || i.textContent?.trim() === testIdOrText,
      );
      item!.click();
      fixture.detectChanges();
      await fixture.whenStable();
    };
    await pick('account-theme');
    await pick('繁體中文');
    await pick('account-logout');
    expect(fixture.componentInstance.events).toEqual(['theme', 'lang:zh-Hant', 'logout']);
  });

  it('hides account items and sign out without an account center', async () => {
    const { fixture, trigger } = await setup({ center: null, languages: [] });
    const menu = await open(fixture, trigger);
    const items = menu.querySelectorAll('[role="menuitem"]');
    expect(items.length).toBe(1);
    expect(items[0].getAttribute('data-testid')).toBe('account-theme');
  });

  it('has no axe violations, closed or open (with a badge)', async () => {
    const { fixture, trigger } = await setup({ badge: 3 });
    expect(fixture.nativeElement.querySelector('[data-testid="account-badge"]')).toBeTruthy();
    // The avatar is decorative inside the labelled button, so the count goes into the button's name.
    expect(trigger.getAttribute('aria-label')).toBe('User menu (3)');
    expect(trigger.querySelector('sanring-avatar')?.getAttribute('aria-hidden')).toBe('true');
    document.body.appendChild(fixture.nativeElement);
    try {
      await expectNoA11yViolations(fixture.nativeElement);
      await expectNoA11yViolations(await open(fixture, trigger));
    } finally {
      fixture.nativeElement.remove();
    }
  });
});
