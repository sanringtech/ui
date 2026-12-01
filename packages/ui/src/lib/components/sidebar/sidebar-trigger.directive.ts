import { Directive, ElementRef, computed, inject } from '@angular/core';
import { SIDEBAR_CONTEXT } from './sidebar-context';

@Directive({
  // Restricted to <button> (like sidebar-rail.directive.ts's `button[sanringSidebarRail]`)
  // rather than left as a bare attribute selector: an unrestricted selector let this be
  // applied to a non-interactive element with no role/tabindex/keyboard support at all.
  // Every documented/tested usage is already a real <button>, so this is compile-time
  // enforcement of the existing convention, not a behavior change.
  selector: 'button[sanringSidebarTrigger]',
  standalone: true,
  host: {
    '[attr.aria-expanded]': 'expanded() ? "true" : "false"',
    '[attr.aria-controls]': 'controlsId()',
    '[attr.aria-haspopup]': 'isMobile() ? "dialog" : null',
    '[attr.data-state]': 'expanded() ? "open" : "closed"',
    '[attr.data-collapsible]': 'ctx.collapsible()',
    '[attr.data-mobile]': 'isMobile() ? "" : null',
    '(click)': 'onClick($event)',
  },
})
export class SidebarTriggerDirective {
  protected readonly ctx = inject(SIDEBAR_CONTEXT);
  private readonly hostElement = inject<ElementRef<HTMLElement>>(ElementRef);

  /** Whether the sidebar is currently rendered as the mobile drawer. */
  protected readonly isMobile = computed(() => this.ctx.isMobile?.() ?? false);

  /** Drawer visibility on mobile, desktop expanded state otherwise. */
  protected readonly expanded = computed(() =>
    this.isMobile() ? (this.ctx.openMobile?.() ?? false) : this.ctx.isOpen(),
  );

  private readonly isSelfTrigger = computed(
    () =>
      this.ctx.sidebarElement() !== null &&
      this.hostElement.nativeElement === this.ctx.sidebarElement(),
  );

  // On mobile the inline sidebar element is hidden and the drawer is a separate
  // modal dialog, so aria-controls is dropped in favour of aria-haspopup="dialog".
  protected readonly controlsId = computed(() =>
    this.isSelfTrigger() || this.isMobile() ? null : this.ctx.sidebarId(),
  );

  protected onClick(event: MouseEvent): void {
    if (this.isSelfTrigger() && event.target !== event.currentTarget) return;

    this.ctx.toggle();
  }
}
