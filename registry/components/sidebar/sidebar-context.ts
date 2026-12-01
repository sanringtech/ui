import { InjectionToken, Signal } from '@angular/core';
import type { SidebarCollapsible, SidebarState } from './sidebar.type';

export interface SidebarContext {
  readonly sidebarId: Signal<string>;
  readonly collapsible: Signal<SidebarCollapsible>;
  /**
   * Desktop expanded state. While the mobile drawer is active this is always `true`
   * (the drawer renders the expanded layout); use `openMobile` for drawer visibility.
   */
  readonly isOpen: Signal<boolean>;
  readonly state: Signal<SidebarState>;
  readonly sidebarElement: Signal<HTMLElement | null>;
  /**
   * `true` while the viewport is below the mobile breakpoint and the sidebar is
   * rendered as an off-canvas drawer. Optional so custom context implementations
   * written before mobile support keep compiling.
   */
  readonly isMobile?: Signal<boolean>;
  /** Whether the mobile drawer is currently open. */
  readonly openMobile?: Signal<boolean>;
  /** Toggles the mobile drawer when `isMobile()`, otherwise the desktop open state. */
  toggle(): void;
  setOpen(open: boolean): void;
  setOpenMobile?(open: boolean): void;
}

export const SIDEBAR_CONTEXT = new InjectionToken<SidebarContext>('SidebarContext');

let _nextId = 0;
export function generateSidebarId(): string {
  return `sanring-sidebar-${_nextId++}`;
}
