// Lives in the docs app (not next to the block) because registry/ ships inside the CLI tarball.
// Imports the staged copy (pnpm pretest), laid out the way the CLI installs blocks next to their components.
// The new-notification toast is covered in ../notify-blocks.spec.ts.
import { OverlayContainer } from '@angular/cdk/overlay';
import { Component } from '@angular/core';
import { type ComponentFixture, TestBed } from '@angular/core/testing';
import { expectNoA11yViolations } from '../../../../../../../packages/ui/src/testing/axe-a11y';
import {
  NOTIFICATION_BELL_LABELS_EN,
  NotificationBellComponent,
  type NotificationBellItem,
  type NotificationBellState,
} from '../../../../registry-stage/notification-bell';

@Component({
  imports: [NotificationBellComponent],
  template: `
    <sanring-notification-bell [items]="items" [unreadCount]="unread" [state]="state" [labels]="labels"
                               [toastOnNew]="false" (openChange)="opens.push($event)"
                               (itemSelected)="picked.push($event.id)" (markAllRead)="markAll = markAll + 1"
                               (retry)="retries = retries + 1" />
  `,
})
class BellHost {
  items: NotificationBellItem[] = [
    { id: 'n1', text: 'Order #1042 shipped', createdAt: '2026-11-30T09:15:00', read: false, sourceLabel: 'ERP' },
    { id: 'n2', text: 'Invoice INV-003 is overdue', createdAt: '2026-11-29T16:40:00', read: true },
  ];
  unread: number | null = 1;
  state: NotificationBellState = 'ready';
  labels = NOTIFICATION_BELL_LABELS_EN;
  opens: boolean[] = [];
  picked: string[] = [];
  markAll = 0;
  retries = 0;
}

// axe-core is slow under jsdom when the whole suite runs in parallel.
describe('notification-bell block', { timeout: 30_000 }, () => {
  let overlay: OverlayContainer;

  afterEach(() => overlay?.ngOnDestroy());

  function setup(patch: Partial<BellHost> = {}) {
    const fixture = TestBed.createComponent(BellHost);
    Object.assign(fixture.componentInstance, patch);
    fixture.detectChanges();
    overlay = TestBed.inject(OverlayContainer);
    const trigger = fixture.nativeElement.querySelector('[data-testid="notification-bell"]') as HTMLButtonElement;
    return { fixture, trigger };
  }

  function open(fixture: ComponentFixture<BellHost>, trigger: HTMLButtonElement): HTMLElement {
    trigger.click();
    fixture.detectChanges();
    return overlay.getContainerElement().querySelector('[role="dialog"]') as HTMLElement;
  }

  it('labels the bell with the unread count and hides the visual badge from assistive tech', () => {
    const { trigger } = setup({ unread: 120 });
    expect(trigger.getAttribute('aria-label')).toBe('Notifications (99+)');
    expect(trigger.getAttribute('aria-expanded')).toBe('false');
    const badge = trigger.querySelector('[data-testid="notification-unread"]');
    expect(badge?.textContent?.trim()).toBe('99+');
    expect(badge?.getAttribute('aria-hidden')).toBe('true');
  });

  it('is just "Notifications" with no badge when nothing is unread', () => {
    const { trigger } = setup({ unread: 0 });
    expect(trigger.getAttribute('aria-label')).toBe('Notifications');
    expect(trigger.querySelector('[data-testid="notification-unread"]')).toBeNull();
  });

  it('opens a labelled popover with the list, and picking an item emits it', () => {
    const { fixture, trigger } = setup();
    const panel = open(fixture, trigger);
    expect(trigger.getAttribute('aria-expanded')).toBe('true');
    expect(panel.getAttribute('aria-label')).toBe('Notifications');
    expect(fixture.componentInstance.opens).toEqual([true]);

    const items = panel.querySelectorAll<HTMLButtonElement>('[data-testid="notification-item"]');
    expect(items.length).toBe(2);
    expect(items[0].hasAttribute('data-unread')).toBe(true);
    expect(items[0].textContent).toContain('ERP');
    expect(items[1].hasAttribute('data-unread')).toBe(false);

    (panel.querySelector('[data-testid="notification-mark-all"]') as HTMLButtonElement).click();
    expect(fixture.componentInstance.markAll).toBe(1);

    items[1].click();
    fixture.detectChanges();
    expect(fixture.componentInstance.picked).toEqual(['n2']);
    expect(trigger.getAttribute('aria-expanded')).toBe('false');
  });

  it('shows the empty message and the error state with retry', () => {
    const { fixture, trigger } = setup({ items: [], unread: 0 });
    expect(open(fixture, trigger).textContent).toContain('No notifications');
    overlay.ngOnDestroy();
    TestBed.resetTestingModule();

    const failed = setup({ state: 'error' });
    const panel = open(failed.fixture, failed.trigger);
    expect(panel.querySelector('[data-testid="notification-error"]')?.textContent).toContain('could not be loaded');
    expect(panel.querySelector('[data-testid="notification-mark-all"]')).toBeNull();
    (panel.querySelector('[data-testid="notification-retry"]') as HTMLButtonElement).click();
    expect(failed.fixture.componentInstance.retries).toBe(1);
  });

  it('has no axe violations, closed or open', async () => {
    const { fixture, trigger } = setup();
    document.body.appendChild(fixture.nativeElement);
    try {
      await expectNoA11yViolations(fixture.nativeElement);
      const panel = open(fixture, trigger);
      await fixture.whenStable();
      await expectNoA11yViolations(panel);
    } finally {
      fixture.nativeElement.remove();
    }
  });
});
