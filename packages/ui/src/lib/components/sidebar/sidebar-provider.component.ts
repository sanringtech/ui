import {
  ChangeDetectionStrategy,
  Component,
  Signal,
  computed,
  effect,
  input,
  model,
  numberAttribute,
  signal,
  untracked,
} from '@angular/core';
import { SIDEBAR_CONTEXT, SidebarContext, generateSidebarId } from './sidebar-context';
import {
  SIDEBAR_MOBILE_BREAKPOINT,
  injectSidebarMediaQuery,
  sidebarMobileQuery,
} from './sidebar-media-query';
import type { SidebarCollapsible, SidebarMobileMode, SidebarState } from './sidebar.type';

@Component({
  selector: 'sanring-sidebar-provider',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `<ng-content></ng-content>`,
  providers: [{ provide: SIDEBAR_CONTEXT, useExisting: SidebarProviderComponent }],
  host: {
    class: 'contents',
  },
})
export class SidebarProviderComponent implements SidebarContext {
  readonly sidebarId: Signal<string> = signal(generateSidebarId());
  readonly open = model(true);
  readonly collapsible = input<SidebarCollapsible>('offcanvas');
  /** Below `mobileBreakpoint`, render the sidebar as an off-canvas drawer (`drawer`) or keep it inline (`none`). */
  readonly mobile = input<SidebarMobileMode>('drawer');
  /** Viewport width (px) below which mobile mode applies. Defaults to Tailwind `md` (768). */
  readonly mobileBreakpoint = input(SIDEBAR_MOBILE_BREAKPOINT, { transform: numberAttribute });

  private readonly belowBreakpoint = injectSidebarMediaQuery(() =>
    this.mobile() === 'drawer' && this.collapsible() !== 'none'
      ? sidebarMobileQuery(this.mobileBreakpoint())
      : null,
  );
  readonly isMobile = computed(
    () => this.mobile() === 'drawer' && this.collapsible() !== 'none' && this.belowBreakpoint(),
  );
  private readonly _openMobile = signal(false);
  readonly openMobile = this._openMobile.asReadonly();

  readonly isOpen = computed(() => this.isMobile() || this.collapsible() === 'none' || this.open());
  readonly state = computed<SidebarState>(() => (this.isOpen() ? 'open' : 'closed'));
  readonly sidebarElement: Signal<HTMLElement | null> = signal(null);

  constructor() {
    // Leaving mobile mode (resize / input change) closes the drawer so it doesn't
    // pop back open the next time the viewport shrinks.
    effect(() => {
      if (!this.isMobile()) untracked(() => this._openMobile.set(false));
    });
  }

  setOpen(open: boolean): void {
    if (!open && this.collapsible() === 'none') return;
    this.open.set(open);
  }

  setOpenMobile(open: boolean): void {
    this._openMobile.set(open && this.isMobile());
  }

  toggle(): void {
    if (this.isMobile()) {
      this._openMobile.update((open) => !open);
      return;
    }
    if (this.collapsible() === 'none') return;
    this.open.update((open) => !open);
  }
}
