export const DIALOG_SURFACE_CLASS =
  // Narrow screens: keep a 1rem safe margin on every side and scroll inside the
  // panel when content is taller than the viewport. On >= sm the max-w-lg cap
  // applies exactly as before.
  'relative z-50 grid w-[calc(100%-2rem)] max-w-lg max-h-[calc(100dvh-2rem)] overflow-y-auto gap-4 p-6 rounded-[var(--sanring-radius-lg)]';
export const OVERLAY_ABSOLUTE_CLOSE_BUTTON_CLASS =
  'absolute right-4 top-4 rounded-[var(--sanring-radius-xs)] text-[var(--sanring-muted)] opacity-70 ring-offset-[var(--sanring-surface)] transition-colors transition-opacity hover:text-[var(--sanring-foreground)] hover:opacity-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--sanring-border-strong)] focus-visible:ring-offset-2 disabled:pointer-events-none';
