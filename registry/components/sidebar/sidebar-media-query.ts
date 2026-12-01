import { isPlatformBrowser } from '@angular/common';
import { PLATFORM_ID, Signal, computed, effect, inject, signal } from '@angular/core';

/** Default mobile breakpoint in px — matches Tailwind's `md` (48rem). */
export const SIDEBAR_MOBILE_BREAKPOINT = 768;

function hasMatchMedia(): boolean {
  return typeof window !== 'undefined' && typeof window.matchMedia === 'function';
}

/**
 * Reactive `matchMedia` signal for the sidebar's mobile detection.
 *
 * - SSR / non-browser platforms (or environments without `matchMedia`, e.g. jsdom)
 *   always report `false`, so server output is the desktop layout.
 * - The value is read synchronously through a `computed`, so the very first render
 *   in the browser already uses the right layout (no desktop → drawer flash).
 * - A `change` listener bumps a version signal so the computed re-evaluates when
 *   the viewport crosses the breakpoint; the listener is removed on destroy or when
 *   the query string changes.
 *
 * Must be called in an injection context.
 */
export function injectSidebarMediaQuery(query: () => string | null): Signal<boolean> {
  if (!isPlatformBrowser(inject(PLATFORM_ID)) || !hasMatchMedia()) {
    return signal(false).asReadonly();
  }

  const version = signal(0);

  effect((onCleanup) => {
    const q = query();
    if (!q) return;
    const mql = window.matchMedia(q);
    const listener = () => version.update((v) => v + 1);
    mql.addEventListener?.('change', listener);
    onCleanup(() => mql.removeEventListener?.('change', listener));
  });

  return computed(() => {
    version();
    const q = query();
    return q ? window.matchMedia(q).matches : false;
  });
}

/** Builds the `max-width` media query used for a given mobile breakpoint (px). */
export function sidebarMobileQuery(breakpoint: number): string {
  // `breakpoint - 0.02px` mirrors Tailwind's `max-md:` so `md:` utilities and the
  // drawer switch at exactly the same width.
  return `(max-width: ${breakpoint - 0.02}px)`;
}
