// MD3 docked date picker — outlined text field + trailing icon button.
// https://m3.material.io/components/date-pickers/specs
// Outlined text field container height 56dp; icon button 40dp container
// (48dp touch target); docked calendar panel 360dp wide.

export const DATE_FIELD_INPUT_CLASS =
  'peer block h-14 w-full rounded-[var(--sanring-radius)] border border-[var(--sanring-border-strong)] bg-[var(--sanring-surface)] pl-4 pr-14 text-base text-[var(--sanring-foreground)] placeholder:text-[var(--sanring-muted)] transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--sanring-border-strong)] disabled:cursor-not-allowed disabled:opacity-50 read-only:bg-[var(--sanring-surface-strong)]';

export const DATE_FIELD_INPUT_ERROR_CLASS =
  'border-[var(--sanring-error-50)] focus-visible:ring-[var(--sanring-error-40)]';

export const DATE_FIELD_TRIGGER_CLASS =
  'absolute right-2 top-1/2 inline-flex size-10 -translate-y-1/2 items-center justify-center rounded-full text-[var(--sanring-muted)] transition-colors hover:bg-[var(--sanring-surface-strong)] hover:text-[var(--sanring-foreground)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--sanring-border-strong)] disabled:pointer-events-none disabled:opacity-50';

export const DATE_FIELD_PANEL_CLASS =
  'w-[22.5rem] max-w-[calc(100vw-2rem)] rounded-[var(--sanring-radius-lg)] p-3 outline-none';
