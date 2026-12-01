// Lives in the docs app (not next to the block) because registry/ ships inside the CLI tarball.
// Imports the staged copy (pnpm pretest), laid out the way the CLI installs blocks next to their components.
// Fixed positioning and link handling are covered in ../notify-blocks.spec.ts.
import { Component } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { expectNoA11yViolations } from '../../../../../../../packages/ui/src/testing/axe-a11y';
import {
  ANNOUNCEMENT_BANNER_LABELS_EN,
  AnnouncementBannerComponent,
  type AnnouncementBannerItem,
} from '../../../../registry-stage/announcement-banner';

@Component({
  imports: [AnnouncementBannerComponent],
  template: `
    <sanring-announcement-banner [items]="items" [dismissible]="dismissible" [labels]="labels"
                                 (dismissed)="dismiss($event)" />
  `,
})
class BannerHost {
  items: AnnouncementBannerItem[] = [
    { id: 'maint', text: 'Maintenance tonight 22:00–23:00', link: 'https://example.com/maintenance' },
    { id: 'policy', text: 'New password policy from Monday' },
  ];
  dismissible = true;
  labels = ANNOUNCEMENT_BANNER_LABELS_EN;
  dismissed: string[] = [];
  dismiss(id: string) {
    this.dismissed.push(id);
    this.items = this.items.filter((b) => b.id !== id);
  }
}

// axe-core is slow under jsdom when the whole suite runs in parallel.
describe('announcement-banner block', { timeout: 30_000 }, () => {
  function setup(patch: Partial<BannerHost> = {}) {
    const fixture = TestBed.createComponent(BannerHost);
    Object.assign(fixture.componentInstance, patch);
    fixture.detectChanges();
    return { fixture, el: fixture.nativeElement as HTMLElement };
  }

  it('renders a labelled region with one status card per item', () => {
    const { el } = setup();
    const region = el.querySelector('section');
    expect(region?.getAttribute('aria-label')).toBe('Announcements');
    const cards = el.querySelectorAll('[data-testid="announcement-banner"]');
    expect(cards.length).toBe(2);
    cards.forEach((card) => expect(card.getAttribute('role')).toBe('status'));
    expect(cards[0].querySelector('a')?.textContent).toContain('Details');
    expect(cards[1].querySelector('a')).toBeNull();
  });

  it('dismisses a card through a labelled button', () => {
    const { fixture, el } = setup();
    const dismiss = el.querySelector('[data-testid="announcement-dismiss"]') as HTMLButtonElement;
    expect(dismiss.getAttribute('aria-label')).toBe('Dismiss announcement');
    dismiss.click();
    fixture.detectChanges();
    expect(fixture.componentInstance.dismissed).toEqual(['maint']);
    expect(el.querySelectorAll('[data-testid="announcement-banner"]').length).toBe(1);
  });

  it('has no dismiss button when not dismissible, and renders nothing without items', () => {
    const { el } = setup({ dismissible: false });
    expect(el.querySelector('[data-testid="announcement-dismiss"]')).toBeNull();
    TestBed.resetTestingModule();
    expect(setup({ items: [] }).el.querySelector('section')).toBeNull();
  });

  it('has no axe violations', async () => {
    await expectNoA11yViolations(setup().el);
  });
});
