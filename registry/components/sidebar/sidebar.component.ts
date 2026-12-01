import { NgTemplateOutlet } from '@angular/common';
import {
  ChangeDetectionStrategy,
  Component,
  ElementRef,
  computed,
  effect,
  inject,
  input,
  model,
  numberAttribute,
  signal,
  untracked,
} from '@angular/core';
import { cn } from '../shared/utils';
import { SheetComponent, SheetContentComponent } from '../sheet';
import { SIDEBAR_CONTEXT, SidebarContext, generateSidebarId } from './sidebar-context';
import {
  SIDEBAR_MOBILE_BREAKPOINT,
  injectSidebarMediaQuery,
  sidebarMobileQuery,
} from './sidebar-media-query';
import type { SidebarCollapsible, SidebarMobileMode, SidebarState } from './sidebar.type';

const MOBILE_DRAWER_CLASS =
  'w-[var(--sanring-sidebar-mobile-width,18rem)] max-w-[85vw] sm:max-w-[85vw] gap-0 overflow-hidden p-0 bg-[var(--sanring-background)]';

@Component({
  selector: 'sanring-sidebar',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [NgTemplateOutlet, SheetComponent, SheetContentComponent],
  // The projected content lives in a single <ng-template> so it can be rendered
  // either inline (desktop) or inside the off-canvas sheet (mobile drawer) without
  // duplicating <ng-content> slots.
  template: `
    <ng-template #content><ng-content></ng-content></ng-template>
    @if (isMobile()) {
      <sanring-sheet [isOpen]="openMobile()" (isOpenChange)="setOpenMobile($event)">
        <sanring-sheet-content
          side="left"
          [class]="mobileDrawerClass()"
          [ariaLabel]="ariaLabel()"
          [ariaLabelledBy]="ariaLabelledBy()"
          [closeAriaLabel]="mobileCloseAriaLabel()"
        >
          <ng-container [ngTemplateOutlet]="content" />
        </sanring-sheet-content>
      </sanring-sheet>
    } @else {
      <ng-container [ngTemplateOutlet]="content" />
    }
  `,
  providers: [{ provide: SIDEBAR_CONTEXT, useExisting: SidebarComponent }],
  host: {
    '[id]': 'sidebarId()',
    '[attr.role]': 'role()',
    '[attr.aria-label]': 'ariaLabelledBy() ? null : ariaLabel()',
    '[attr.aria-labelledby]': 'ariaLabelledBy()',
    '[class]': 'hostClass()',
    '[attr.data-open]': 'isOpen() ? "" : null',
    '[attr.data-state]': 'state()',
    '[attr.data-collapsible]': 'collapsible()',
    '[attr.data-mobile]': 'isMobile() ? "" : null',
  },
})
export class SidebarComponent implements SidebarContext {
  readonly elementRef = inject<ElementRef<HTMLElement>>(ElementRef);
  private readonly parentCtx = inject(SIDEBAR_CONTEXT, { optional: true, skipSelf: true });

  readonly id = input(generateSidebarId());
  readonly class = input<string | undefined>();
  readonly open = model(true);
  readonly role = input<'complementary' | 'navigation'>('complementary');
  readonly ariaLabel = input<string | undefined>('Sidebar');
  readonly ariaLabelledBy = input<string | undefined>();
  /**
   * Mobile behavior below `mobileBreakpoint` (ignored when inside a
   * `sanring-sidebar-provider` — the provider's value wins, like `collapsible`).
   */
  readonly mobile = input<SidebarMobileMode>('drawer');
  /** Viewport width (px) below which mobile mode applies. Defaults to Tailwind `md` (768). */
  readonly mobileBreakpoint = input(SIDEBAR_MOBILE_BREAKPOINT, { transform: numberAttribute });
  /** Extra classes for the mobile drawer panel. */
  readonly mobileClass = input<string | undefined>();
  /** Accessible label of the mobile drawer's close button. */
  readonly mobileCloseAriaLabel = input('Close sidebar');

  // 底層 input 改名 _collapsible 避免跟下面的 computed `collapsible`（合併 parent provider
  // 後的有效值）撞名，再用 alias 讓範本上還是寫 `collapsible`。
  // eslint-disable-next-line @angular-eslint/no-input-rename
  readonly _collapsible = input<SidebarCollapsible>('offcanvas', { alias: 'collapsible' });

  // SidebarContext implementation — effective values accounting for parent provider
  readonly sidebarId = computed(() => this.parentCtx?.sidebarId() ?? this.id());
  readonly sidebarElement = computed<HTMLElement | null>(() => this.elementRef.nativeElement);
  readonly collapsible = computed<SidebarCollapsible>(
    () => this.parentCtx?.collapsible() ?? this._collapsible(),
  );

  // Standalone (no provider) mobile detection; only queried when there is no parent.
  private readonly ownBelowBreakpoint = injectSidebarMediaQuery(() =>
    !this.parentCtx && this.mobile() === 'drawer' && this._collapsible() !== 'none'
      ? sidebarMobileQuery(this.mobileBreakpoint())
      : null,
  );
  private readonly _openMobile = signal(false);

  readonly isMobile = computed(() =>
    this.parentCtx
      ? (this.parentCtx.isMobile?.() ?? false)
      : this.mobile() === 'drawer' && this._collapsible() !== 'none' && this.ownBelowBreakpoint(),
  );
  readonly openMobile = computed(() =>
    this.parentCtx ? (this.parentCtx.openMobile?.() ?? false) : this._openMobile(),
  );
  readonly isOpen = computed(
    () =>
      this.isMobile() ||
      this.collapsible() === 'none' ||
      (this.parentCtx ? this.parentCtx.isOpen() : this.open()),
  );
  readonly state = computed<SidebarState>(() => (this.isOpen() ? 'open' : 'closed'));

  protected readonly mobileDrawerClass = computed(() =>
    cn(MOBILE_DRAWER_CLASS, this.mobileClass()),
  );

  protected readonly hostClass = computed(() =>
    this.isMobile()
      ? // The drawer is portaled into the CDK overlay container; the inline host
        // collapses so the inset content takes the full width.
        cn(this.class(), 'hidden')
      : cn(
          'flex h-full min-w-0 flex-col overflow-hidden border-r border-[var(--sanring-border)] bg-[var(--sanring-background)]',
          'relative',
          'transition-[width,border-color] duration-200 ease-out',
          this.isOpen() && 'w-[var(--sanring-sidebar-width,16rem)]',
          !this.isOpen() && this.collapsible() === 'icon' && 'w-14',
          !this.isOpen() && this.collapsible() === 'offcanvas' && 'w-0 border-r-0',
          this.class(),
        ),
  );

  constructor() {
    effect(() => {
      if (!this.isMobile()) untracked(() => this._openMobile.set(false));
    });
  }

  setOpen(open: boolean): void {
    if (this.parentCtx) {
      this.parentCtx.setOpen(open);
      return;
    }
    if (!open && this.collapsible() === 'none') return;
    this.open.set(open);
  }

  setOpenMobile(open: boolean): void {
    if (this.parentCtx) {
      this.parentCtx.setOpenMobile?.(open);
      return;
    }
    this._openMobile.set(open && this.isMobile());
  }

  toggle(): void {
    if (this.parentCtx) {
      this.parentCtx.toggle();
      return;
    }
    if (this.isMobile()) {
      this._openMobile.update((open) => !open);
      return;
    }
    if (this.collapsible() === 'none') return;
    this.open.update((open) => !open);
  }
}
