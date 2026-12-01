import { OverlayContainer } from '@angular/cdk/overlay';
import { Component, ViewChild, signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { vi } from 'vitest';

import { expectNoA11yViolations } from '../../../testing/axe-a11y';
import {
  CollapsibleComponent,
  CollapsibleContentDirective,
  CollapsibleTriggerDirective,
} from '../collapsible';
import { SidebarContentComponent } from './sidebar-content.component';
import { SidebarFooterComponent } from './sidebar-footer.component';
import { SidebarGroupContentComponent } from './sidebar-group-content.component';
import { SidebarGroupLabelComponent } from './sidebar-group-label.component';
import { SidebarGroupComponent } from './sidebar-group.component';
import { SidebarHeaderComponent } from './sidebar-header.component';
import { SidebarInsetDirective } from './sidebar-inset.directive';
import { SidebarMenuActionDirective } from './sidebar-menu-action.directive';
import { SidebarMenuBadgeComponent } from './sidebar-menu-badge.component';
import { SidebarMenuButtonDirective } from './sidebar-menu-button.directive';
import { SidebarMenuItemComponent } from './sidebar-menu-item.component';
import { SidebarMenuSubItemComponent } from './sidebar-menu-sub-item.component';
import { SidebarMenuSubComponent } from './sidebar-menu-sub.component';
import { SidebarMenuComponent } from './sidebar-menu.component';
import { SidebarProviderComponent } from './sidebar-provider.component';
import { SidebarRailDirective } from './sidebar-rail.directive';
import { SidebarTriggerDirective } from './sidebar-trigger.directive';
import { SidebarComponent } from './sidebar.component';

@Component({
  imports: [
    CollapsibleComponent,
    CollapsibleContentDirective,
    CollapsibleTriggerDirective,
    SidebarProviderComponent,
    SidebarComponent,
    SidebarHeaderComponent,
    SidebarContentComponent,
    SidebarFooterComponent,
    SidebarGroupComponent,
    SidebarGroupContentComponent,
    SidebarGroupLabelComponent,
    SidebarMenuComponent,
    SidebarMenuItemComponent,
    SidebarMenuButtonDirective,
    SidebarMenuActionDirective,
    SidebarMenuBadgeComponent,
    SidebarMenuSubComponent,
    SidebarMenuSubItemComponent,
    SidebarRailDirective,
    SidebarInsetDirective,
    SidebarTriggerDirective,
  ],
  template: `
    <sanring-sidebar-provider [collapsible]="collapsible()">
      <sanring-sidebar class="custom-sidebar-class">
        <sanring-sidebar-header>
          <button type="button" sanringSidebarTrigger aria-label="Toggle sidebar">Toggle</button>
        </sanring-sidebar-header>

        <sanring-sidebar-content>
          <sanring-sidebar-group>
            <sanring-sidebar-group-label>Platform</sanring-sidebar-group-label>
            <sanring-sidebar-group-content>
              <sanring-sidebar-menu>
                <sanring-sidebar-menu-item>
                  <sanring-collapsible [open]="true">
                    <button type="button" sanringSidebarMenuButton active sanringCollapsibleTrigger>
                      Dashboard
                    </button>
                    <sanring-sidebar-menu-sub sanringCollapsibleContent>
                      <sanring-sidebar-menu-sub-item>
                        <a href="#">Overview</a>
                      </sanring-sidebar-menu-sub-item>
                      <sanring-sidebar-menu-sub-item>
                        <a href="#">Reports</a>
                      </sanring-sidebar-menu-sub-item>
                    </sanring-sidebar-menu-sub>
                  </sanring-collapsible>
                </sanring-sidebar-menu-item>

                <sanring-sidebar-menu-item>
                  <a href="#" sanringSidebarMenuButton>
                    Inbox
                    <sanring-sidebar-menu-badge>3</sanring-sidebar-menu-badge>
                  </a>
                  <button type="button" sanringSidebarMenuAction aria-label="Inbox actions">
                    …
                  </button>
                </sanring-sidebar-menu-item>
              </sanring-sidebar-menu>
            </sanring-sidebar-group-content>
          </sanring-sidebar-group>
        </sanring-sidebar-content>

        <sanring-sidebar-footer>
          <a href="#" sanringSidebarMenuButton>Account</a>
        </sanring-sidebar-footer>

        <button type="button" sanringSidebarRail aria-label="Toggle sidebar"></button>
        <div sanringSidebarMenuButton class="non-native-menu-button">Custom menu button</div>
        <a sanringSidebarMenuButton class="href-less-menu-button">Anchor action</a>
        <span sanringSidebarMenuAction class="enabled-menu-action">Custom action</span>
        <div sanringSidebarMenuAction disabled class="non-native-menu-action">
          Disabled custom action
        </div>
      </sanring-sidebar>

      <main sanringSidebarInset>
        <button type="button" sanringSidebarTrigger aria-label="Toggle sidebar">Toggle</button>
        Main content
      </main>
    </sanring-sidebar-provider>
  `,
})
class SidebarTestHost {
  readonly collapsible = signal<'icon' | 'none'>('icon');
}

describe('SidebarComponent', () => {
  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [SidebarTestHost],
    }).compileComponents();
  });

  function createFixture() {
    const fixture = TestBed.createComponent(SidebarTestHost);
    fixture.detectChanges();
    return fixture;
  }

  it('merges host class with consumer class', () => {
    const fixture = createFixture();
    const sidebar = fixture.nativeElement.querySelector('sanring-sidebar');
    expect(sidebar?.classList.contains('custom-sidebar-class')).toBe(true);
    expect(sidebar?.getAttribute('role')).toBe('complementary');
    expect(sidebar?.getAttribute('aria-label')).toBe('Sidebar');
  });

  it('gives non-native menu controls complete button semantics and keyboard activation', () => {
    const fixture = createFixture();
    const root = fixture.nativeElement as HTMLElement;
    const menuButton = root.querySelector('.non-native-menu-button') as HTMLElement;
    const hrefLessButton = root.querySelector('.href-less-menu-button') as HTMLElement;
    const enabledMenuAction = root.querySelector('.enabled-menu-action') as HTMLElement;
    const menuAction = root.querySelector('.non-native-menu-action') as HTMLElement;
    let clicks = 0;
    menuButton.addEventListener('click', () => clicks++);

    expect(menuButton.getAttribute('role')).toBe('button');
    expect(menuButton.getAttribute('tabindex')).toBe('0');
    menuButton.dispatchEvent(new KeyboardEvent('keydown', { key: 'Enter', bubbles: true }));
    menuButton.dispatchEvent(new KeyboardEvent('keydown', { key: ' ', bubbles: true }));
    menuButton.dispatchEvent(
      new KeyboardEvent('keydown', { key: ' ', repeat: true, bubbles: true }),
    );
    expect(clicks).toBe(2);

    let hrefLessClicks = 0;
    hrefLessButton.addEventListener('click', () => hrefLessClicks++);
    expect(hrefLessButton.getAttribute('role')).toBe('button');
    expect(hrefLessButton.getAttribute('tabindex')).toBe('0');
    hrefLessButton.dispatchEvent(new KeyboardEvent('keydown', { key: ' ', bubbles: true }));
    expect(hrefLessClicks).toBe(1);

    let actionClicks = 0;
    enabledMenuAction.addEventListener('click', () => actionClicks++);
    expect(enabledMenuAction.getAttribute('role')).toBe('button');
    expect(enabledMenuAction.getAttribute('tabindex')).toBe('0');
    enabledMenuAction.dispatchEvent(new KeyboardEvent('keydown', { key: 'Enter', bubbles: true }));
    enabledMenuAction.dispatchEvent(
      new KeyboardEvent('keydown', { key: 'Enter', repeat: true, bubbles: true }),
    );
    expect(actionClicks).toBe(1);

    expect(menuAction.getAttribute('role')).toBe('button');
    expect(menuAction.getAttribute('aria-disabled')).toBe('true');
    expect(menuAction.getAttribute('tabindex')).toBe('-1');
  });

  it('locks the sidebar open and ignores toggle attempts when collapsible="none"', () => {
    const fixture = createFixture();
    fixture.componentInstance.collapsible.set('none');
    fixture.detectChanges();

    const root = fixture.nativeElement as HTMLElement;
    const sidebar = root.querySelector('sanring-sidebar') as HTMLElement;
    const [sidebarTrigger] = Array.from(root.querySelectorAll('button[sanringSidebarTrigger]'));

    expect(sidebar.getAttribute('data-state')).toBe('open');

    (sidebarTrigger as HTMLButtonElement).click();
    fixture.detectChanges();

    expect(sidebar.getAttribute('data-state')).toBe('open');
    expect(sidebar.getAttribute('data-open')).toBe('');
  });

  it('toggles open state through sanringSidebarRail', () => {
    const fixture = createFixture();
    const root = fixture.nativeElement as HTMLElement;
    const sidebar = root.querySelector('sanring-sidebar') as HTMLElement;
    const rail = root.querySelector('button[sanringSidebarRail]') as HTMLButtonElement;

    expect(sidebar.getAttribute('data-state')).toBe('open');
    expect(rail.getAttribute('aria-expanded')).toBe('true');

    rail.click();
    fixture.detectChanges();

    expect(sidebar.getAttribute('data-state')).toBe('closed');
    expect(rail.getAttribute('aria-expanded')).toBe('false');
  });

  it('toggles open state through sanringSidebarTrigger, reflected as data-state on the sidebar', () => {
    const fixture = createFixture();
    const root = fixture.nativeElement as HTMLElement;
    const sidebar = root.querySelector('sanring-sidebar') as HTMLElement;
    const [sidebarTrigger] = Array.from(root.querySelectorAll('button[sanringSidebarTrigger]'));

    expect(sidebar.getAttribute('data-state')).toBe('open');
    expect(sidebar.getAttribute('data-open')).toBe('');

    (sidebarTrigger as HTMLButtonElement).click();
    fixture.detectChanges();

    expect(sidebar.getAttribute('data-state')).toBe('closed');
    expect(sidebar.getAttribute('data-open')).toBeNull();
  });

  it('renders menu roles and a labelled group', () => {
    const fixture = createFixture();
    const root = fixture.nativeElement as HTMLElement;

    expect(root.querySelector('sanring-sidebar-menu')?.getAttribute('role')).toBe('list');
    expect(root.querySelectorAll('sanring-sidebar-menu-item')[0]?.getAttribute('role')).toBe(
      'listitem',
    );
    expect(root.querySelector('sanring-sidebar-group-label')?.textContent?.trim()).toBe('Platform');
  });

  it('has no axe-detectable a11y violations', async () => {
    const fixture = createFixture();

    await expectNoA11yViolations(fixture.nativeElement);
  });
});

// ---------------------------------------------------------------------------
// Mobile drawer mode
// ---------------------------------------------------------------------------

interface MockMediaQueryList {
  matches: boolean;
  media: string;
  addEventListener: (type: 'change', listener: () => void) => void;
  removeEventListener: (type: 'change', listener: () => void) => void;
}

/** Installs a controllable `window.matchMedia`; `setMatches` simulates crossing the breakpoint. */
function mockMatchMedia(initialMatches: boolean) {
  let matches = initialMatches;
  const listeners = new Set<() => void>();
  const original = window.matchMedia;
  const queries: string[] = [];

  window.matchMedia = vi.fn((media: string): MockMediaQueryList => {
    queries.push(media);
    return {
      get matches() {
        return matches;
      },
      media,
      addEventListener: (_type, listener) => listeners.add(listener),
      removeEventListener: (_type, listener) => listeners.delete(listener),
    };
  }) as unknown as typeof window.matchMedia;

  return {
    queries,
    listeners,
    setMatches(next: boolean) {
      matches = next;
      for (const listener of [...listeners]) listener();
    },
    restore() {
      window.matchMedia = original;
    },
  };
}

@Component({
  imports: [
    SidebarProviderComponent,
    SidebarComponent,
    SidebarContentComponent,
    SidebarMenuComponent,
    SidebarMenuItemComponent,
    SidebarMenuButtonDirective,
    SidebarInsetDirective,
    SidebarTriggerDirective,
  ],
  template: `
    <sanring-sidebar-provider
      #provider
      [collapsible]="collapsible()"
      [mobile]="mobile()"
      [mobileBreakpoint]="breakpoint()"
    >
      <sanring-sidebar>
        <sanring-sidebar-content>
          <sanring-sidebar-menu>
            <sanring-sidebar-menu-item>
              <a href="#" sanringSidebarMenuButton class="drawer-link">Dashboard</a>
            </sanring-sidebar-menu-item>
          </sanring-sidebar-menu>
        </sanring-sidebar-content>
      </sanring-sidebar>
      <main sanringSidebarInset>
        <button type="button" sanringSidebarTrigger aria-label="Toggle sidebar" class="trigger">
          Toggle
        </button>
      </main>
    </sanring-sidebar-provider>
  `,
})
class MobileSidebarHost {
  readonly collapsible = signal<'icon' | 'offcanvas' | 'none'>('icon');
  readonly mobile = signal<'drawer' | 'none'>('drawer');
  readonly breakpoint = signal(768);
  @ViewChild('provider') provider!: SidebarProviderComponent;
}

@Component({
  imports: [SidebarComponent, SidebarContentComponent],
  template: `
    <sanring-sidebar #sidebar>
      <sanring-sidebar-content>
        <a href="#" class="drawer-link">Standalone link</a>
      </sanring-sidebar-content>
    </sanring-sidebar>
  `,
})
class StandaloneMobileSidebarHost {
  @ViewChild('sidebar') sidebar!: SidebarComponent;
}

describe('SidebarComponent mobile drawer', () => {
  let overlayContainer: OverlayContainer | undefined;
  let media: ReturnType<typeof mockMatchMedia> | undefined;

  async function setup(matches: boolean) {
    media = mockMatchMedia(matches);
    await TestBed.configureTestingModule({
      imports: [MobileSidebarHost, StandaloneMobileSidebarHost],
    }).compileComponents();
    overlayContainer = TestBed.inject(OverlayContainer);
    return media;
  }

  afterEach(() => {
    media?.restore();
    media = undefined;
    document.body.style.overflow = '';
    document.body.style.paddingRight = '';
    overlayContainer?.ngOnDestroy();
    overlayContainer = undefined;
  });

  function overlayDialog(): HTMLElement | null {
    return overlayContainer?.getContainerElement().querySelector('[role="dialog"]') ?? null;
  }

  it('keeps the inline desktop layout at or above the breakpoint', async () => {
    const mq = await setup(false);
    const fixture = TestBed.createComponent(MobileSidebarHost);
    fixture.detectChanges();

    const root = fixture.nativeElement as HTMLElement;
    const sidebar = root.querySelector('sanring-sidebar') as HTMLElement;
    const trigger = root.querySelector('.trigger') as HTMLButtonElement;

    expect(fixture.componentInstance.provider.isMobile()).toBe(false);
    expect(sidebar.classList.contains('hidden')).toBe(false);
    expect(sidebar.querySelector('.drawer-link')).not.toBeNull();
    expect(sidebar.hasAttribute('data-mobile')).toBe(false);
    expect(trigger.getAttribute('aria-controls')).toBe(sidebar.id);
    expect(trigger.getAttribute('aria-haspopup')).toBeNull();
    expect(mq.queries).toContain('(max-width: 767.98px)');
  });

  it('renders as a closed off-canvas drawer below the breakpoint and exposes isMobile', async () => {
    await setup(true);
    const fixture = TestBed.createComponent(MobileSidebarHost);
    fixture.detectChanges();

    const root = fixture.nativeElement as HTMLElement;
    const sidebar = root.querySelector('sanring-sidebar') as HTMLElement;
    const trigger = root.querySelector('.trigger') as HTMLButtonElement;

    expect(fixture.componentInstance.provider.isMobile()).toBe(true);
    expect(sidebar.classList.contains('hidden')).toBe(true);
    expect(sidebar.hasAttribute('data-mobile')).toBe(true);
    expect(overlayDialog()).toBeNull();
    expect(trigger.getAttribute('aria-expanded')).toBe('false');
    expect(trigger.getAttribute('aria-haspopup')).toBe('dialog');
    expect(trigger.getAttribute('aria-controls')).toBeNull();
  });

  it('opens from the trigger, focuses the drawer, locks scroll, and closes on Escape', async () => {
    await setup(true);
    const fixture = TestBed.createComponent(MobileSidebarHost);
    fixture.detectChanges();

    const trigger = (fixture.nativeElement as HTMLElement).querySelector(
      '.trigger',
    ) as HTMLButtonElement;
    trigger.focus();
    trigger.click();
    fixture.detectChanges();
    await fixture.whenStable();

    const dialog = overlayDialog() as HTMLElement;
    expect(dialog).not.toBeNull();
    expect(dialog.getAttribute('aria-modal')).toBe('true');
    expect(dialog.getAttribute('aria-label')).toBe('Sidebar');
    expect(dialog.querySelector('.drawer-link')).not.toBeNull();
    expect(trigger.getAttribute('aria-expanded')).toBe('true');
    expect(document.activeElement).toBe(dialog);
    expect(document.body.style.overflow).toBe('hidden');
    // The drawer always renders the expanded layout, regardless of desktop collapse.
    expect(fixture.componentInstance.provider.isOpen()).toBe(true);

    document.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape' }));
    fixture.detectChanges();

    expect(fixture.componentInstance.provider.openMobile()).toBe(false);
    expect(trigger.getAttribute('aria-expanded')).toBe('false');
  });

  it('closes the drawer on backdrop click', async () => {
    await setup(true);
    const fixture = TestBed.createComponent(MobileSidebarHost);
    fixture.detectChanges();

    fixture.componentInstance.provider.toggle();
    fixture.detectChanges();
    await fixture.whenStable();

    const backdrop = overlayContainer
      ?.getContainerElement()
      .querySelector('div[aria-hidden="true"]') as HTMLElement;
    expect(backdrop).not.toBeNull();
    backdrop.click();
    fixture.detectChanges();

    expect(fixture.componentInstance.provider.openMobile()).toBe(false);
  });

  it('does not touch the desktop open state when toggling on mobile', async () => {
    await setup(true);
    const fixture = TestBed.createComponent(MobileSidebarHost);
    fixture.detectChanges();
    const provider = fixture.componentInstance.provider;

    provider.toggle();
    fixture.detectChanges();

    expect(provider.openMobile()).toBe(true);
    expect(provider.open()).toBe(true);
  });

  it('returns to the inline layout and closes the drawer when the viewport grows', async () => {
    const mq = await setup(true);
    const fixture = TestBed.createComponent(MobileSidebarHost);
    fixture.detectChanges();
    const provider = fixture.componentInstance.provider;

    provider.toggle();
    fixture.detectChanges();
    expect(provider.openMobile()).toBe(true);

    mq.setMatches(false);
    fixture.detectChanges();
    await fixture.whenStable();

    const sidebar = (fixture.nativeElement as HTMLElement).querySelector(
      'sanring-sidebar',
    ) as HTMLElement;
    expect(provider.isMobile()).toBe(false);
    expect(provider.openMobile()).toBe(false);
    expect(sidebar.classList.contains('hidden')).toBe(false);
    expect(sidebar.querySelector('.drawer-link')).not.toBeNull();
    expect(overlayDialog()).toBeNull();
  });

  it('opts out of the drawer with mobile="none"', async () => {
    await setup(true);
    const fixture = TestBed.createComponent(MobileSidebarHost);
    fixture.componentInstance.mobile.set('none');
    fixture.detectChanges();

    const sidebar = (fixture.nativeElement as HTMLElement).querySelector(
      'sanring-sidebar',
    ) as HTMLElement;
    expect(fixture.componentInstance.provider.isMobile()).toBe(false);
    expect(sidebar.classList.contains('hidden')).toBe(false);
  });

  it('never uses the drawer for collapsible="none" sidebars', async () => {
    await setup(true);
    const fixture = TestBed.createComponent(MobileSidebarHost);
    fixture.componentInstance.collapsible.set('none');
    fixture.detectChanges();

    expect(fixture.componentInstance.provider.isMobile()).toBe(false);
  });

  it('honours a custom mobileBreakpoint', async () => {
    const mq = await setup(false);
    const fixture = TestBed.createComponent(MobileSidebarHost);
    fixture.componentInstance.breakpoint.set(1024);
    fixture.detectChanges();

    expect(mq.queries).toContain('(max-width: 1023.98px)');
  });

  it('supports the drawer on a standalone sidebar without a provider', async () => {
    await setup(true);
    const fixture = TestBed.createComponent(StandaloneMobileSidebarHost);
    fixture.detectChanges();
    const sidebar = fixture.componentInstance.sidebar;

    expect(sidebar.isMobile()).toBe(true);
    sidebar.toggle();
    fixture.detectChanges();
    await fixture.whenStable();

    expect(sidebar.openMobile()).toBe(true);
    expect(overlayDialog()?.querySelector('.drawer-link')).not.toBeNull();

    sidebar.setOpenMobile(false);
    fixture.detectChanges();
    expect(sidebar.openMobile()).toBe(false);
  });

  it('has no axe-detectable a11y violations with the drawer open', async () => {
    await setup(true);
    const fixture = TestBed.createComponent(MobileSidebarHost);
    fixture.detectChanges();
    fixture.componentInstance.provider.toggle();
    fixture.detectChanges();
    await fixture.whenStable();

    await expectNoA11yViolations(overlayContainer!.getContainerElement());
  });
});
