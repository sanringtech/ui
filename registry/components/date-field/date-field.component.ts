import { CdkTrapFocus, _IdGenerator } from '@angular/cdk/a11y';
import {
  CdkConnectedOverlay,
  CdkOverlayOrigin,
  ConnectionPositionPair,
  Overlay,
} from '@angular/cdk/overlay';
import {
  ChangeDetectionStrategy,
  Component,
  ElementRef,
  Injector,
  afterNextRender,
  booleanAttribute,
  computed,
  effect,
  forwardRef,
  inject,
  input,
  output,
  signal,
  untracked,
  viewChild,
} from '@angular/core';
import { NG_VALIDATORS, NG_VALUE_ACCESSOR, ValidationErrors, Validator } from '@angular/forms';
import { LucideCalendar } from '@lucide/angular';
import {
  CALENDAR_LOCALE,
  CALENDAR_LOCALE_ZH_HANT_TW,
  CALENDAR_TODAY,
  CalendarLocale,
  DEFAULT_DATE_TEXT_PATTERN,
  Day,
  DisabledInput,
  formatDateText,
  parseDateText,
  withWeekStartsOn,
} from '@sanring/date-picker-core';
import { cn } from '../shared/utils';
import { CalendarComponent } from '../calendar/calendar.component';
import { CalendarSize } from '../calendar/calendar.type';
import { OVERLAY_SURFACE_CLASS } from '../shared/component-styles';
import { FieldType, SANRING_FIELD_CONTROL } from '../field/field.type';
import { SanringCvaBase, SanringFieldControlAdapter } from '../shared/cva-base';
import {
  DATE_FIELD_INPUT_CLASS,
  DATE_FIELD_INPUT_ERROR_CLASS,
  DATE_FIELD_PANEL_CLASS,
  DATE_FIELD_TRIGGER_CLASS,
} from './date-field.styles';
import { DateFieldParseError, DateFieldValue } from './date-field.type';

const PANEL_POSITIONS: ConnectionPositionPair[] = [
  { originX: 'start', originY: 'bottom', overlayX: 'start', overlayY: 'top', offsetY: 4 },
  { originX: 'start', originY: 'top', overlayX: 'start', overlayY: 'bottom', offsetY: -4 },
  { originX: 'end', originY: 'bottom', overlayX: 'end', overlayY: 'top', offsetY: 4 },
  { originX: 'end', originY: 'top', overlayX: 'end', overlayY: 'bottom', offsetY: -4 },
];

/**
 * Docked date field: a typed text input plus a calendar popover.
 *
 * Follows the Material 3 *docked* date picker — an outlined text field (56px
 * high) with a trailing calendar icon button that opens a calendar panel
 * anchored under the field:
 * - https://m3.material.io/components/date-pickers/specs
 * - https://m3.material.io/components/date-pickers/guidelines
 *
 * The panel follows the WAI-ARIA APG "Date Picker Dialog" example
 * (https://www.w3.org/WAI/ARIA/apg/patterns/dialog-modal/examples/datepicker-dialog/):
 * role="dialog" + aria-modal="true" + aria-label, focus moves onto the selected
 * date (or today / the nearest enabled day) when it opens, Tab is trapped
 * inside, Escape closes it and returns focus to the calendar button, and
 * picking a day fills the input, closes the panel and returns focus to the
 * button. It is an overlay, not a confirm dialog — there are no OK/Cancel
 * buttons; a pick commits immediately.
 *
 * Typed text is parsed on blur / Enter with date-picker-core's
 * `parseDateText()` using `format` (default `yyyy/MM/dd`; `2026/2/3` is also
 * accepted). An invalid, out-of-range or disabled date keeps the typed text,
 * sets `aria-invalid`, emits `parseErrorChange`, sets the form value to null
 * and makes the built-in validator report `{ sanringDateField: { error } }`.
 * Rendering the error message is the consuming form's job.
 */
@Component({
  selector: 'sanring-date-field',
  standalone: true,
  exportAs: 'sanringDateField',
  imports: [CalendarComponent, CdkConnectedOverlay, CdkOverlayOrigin, CdkTrapFocus, LucideCalendar],
  changeDetection: ChangeDetectionStrategy.OnPush,
  providers: [
    {
      provide: NG_VALUE_ACCESSOR,
      useExisting: forwardRef(() => DateFieldComponent),
      multi: true,
    },
    {
      provide: NG_VALIDATORS,
      useExisting: forwardRef(() => DateFieldComponent),
      multi: true,
    },
    // Same reason as Calendar/DatePicker: SanringFieldControl's `disabled`/`required`/`id`
    // would collide with this component's same-named inputs, so an adapter bridges them.
    {
      provide: SANRING_FIELD_CONTROL,
      useFactory: (host: DateFieldComponent) =>
        new SanringFieldControlAdapter(FieldType.dateField, host),
      deps: [forwardRef(() => DateFieldComponent)],
    },
  ],
  host: {
    // The id belongs to the inner <input> (so <label for> works); strip the static
    // `id="…"` attribute Angular would otherwise also leave on this host element,
    // which would create a duplicate id that the label resolves to first.
    '[attr.id]': 'null',
    '[class]': 'hostClass()',
    '[attr.data-disabled]': 'isDisabled() ? "" : null',
    '[attr.data-invalid]': 'isInvalid() ? "" : null',
    '[attr.data-open]': 'isOpen() ? "" : null',
  },
  template: `
    <div class="relative" cdkOverlayOrigin #origin="cdkOverlayOrigin">
      <input
        #inputEl
        type="text"
        autocomplete="off"
        [id]="id()"
        [class]="inputClass()"
        [value]="text()"
        [attr.placeholder]="placeholder() ?? format()"
        [disabled]="isDisabled()"
        [readOnly]="readonly()"
        [required]="required()"
        [attr.aria-required]="fieldRequired ? 'true' : null"
        [attr.aria-invalid]="isInvalid() ? 'true' : null"
        [attr.aria-label]="ariaLabel() ?? null"
        [attr.aria-labelledby]="ariaLabelledBy() ?? null"
        [attr.aria-describedby]="computedAriaDescribedBy() ?? null"
        (input)="onInput($event)"
        (keydown)="onInputKeydown($event)"
        (focus)="onFocus()"
        (blur)="onInputBlur()"
      />
      <button
        #triggerEl
        type="button"
        aria-haspopup="dialog"
        [class]="triggerClass"
        [attr.aria-label]="openLabel()"
        [attr.aria-expanded]="isOpen() ? 'true' : 'false'"
        [attr.aria-controls]="isOpen() ? panelId : null"
        [disabled]="isDisabled() || readonly()"
        (click)="toggle()"
      >
        <svg lucideCalendar [size]="20" aria-hidden="true"></svg>
      </button>
    </div>

    <ng-template
      cdkConnectedOverlay
      [cdkConnectedOverlayOrigin]="origin"
      [cdkConnectedOverlayOpen]="isOpen()"
      [cdkConnectedOverlayPositions]="positions"
      [cdkConnectedOverlayPush]="true"
      [cdkConnectedOverlayViewportMargin]="16"
      [cdkConnectedOverlayScrollStrategy]="scrollStrategy"
      (overlayOutsideClick)="onOutsideClick($event)"
      (attach)="onPanelAttach()"
      (detach)="onPanelDetach()"
    >
      <div
        role="dialog"
        aria-modal="true"
        tabindex="-1"
        cdkTrapFocus
        [id]="panelId"
        [attr.aria-label]="dialogLabel()"
        [class]="panelClass()"
        (keydown)="onPanelKeydown($event)"
      >
        <sanring-calendar
          [locale]="resolvedLocale()"
          [size]="size()"
          [min]="min()"
          [max]="max()"
          [disabled]="disabledDates()"
          [allowDeselect]="false"
          [prevMonthLabel]="prevMonthLabel()"
          [nextMonthLabel]="nextMonthLabel()"
          (dateActivated)="onDatePicked($event)"
        />
      </div>
    </ng-template>
  `,
})
export class DateFieldComponent extends SanringCvaBase<DateFieldValue> implements Validator {
  private readonly injectedLocale = inject(CALENDAR_LOCALE, { optional: true });
  private readonly today = inject(CALENDAR_TODAY);
  private readonly elementRef = inject(ElementRef<HTMLElement>);
  private readonly injector = inject(Injector);
  private readonly idGenerator = inject(_IdGenerator);

  readonly class = input<string | undefined>();
  /** Id of the text input, so an external `<label for>` targets it. */
  readonly id = input(this.idGenerator.getId('sanring-date-field-', true));
  /** Text pattern for display and parsing — tokens yyyy, MM, M, dd, d (date-picker-core). */
  readonly format = input<string>(DEFAULT_DATE_TEXT_PATTERN);
  /** Placeholder; defaults to the format pattern. */
  readonly placeholder = input<string | undefined>();
  /** Inclusive earliest selectable / typeable day. */
  readonly min = input<Date | null | undefined>(undefined);
  /** Inclusive latest selectable / typeable day. */
  readonly max = input<Date | null | undefined>(undefined);
  /** Disables the whole control (also driven by a form control's disabled state). */
  readonly disabled = input(false, { transform: booleanAttribute });
  /** Individual unselectable days — same matcher contract as sanring-calendar's `disabled`. */
  readonly disabledDates = input<DisabledInput | undefined>(undefined);
  readonly readonly = input(false, { transform: booleanAttribute });
  readonly required = input(false, { transform: booleanAttribute });
  /**
   * Error state decided by the consuming form (e.g. a server-side or cross-field error such as
   * "end date before start date"). Shows the error outline and `aria-invalid` without needing a
   * touched/invalid form control; the visible message stays the form's job.
   */
  readonly invalid = input(false, { transform: booleanAttribute });
  /** Calendar locale; falls back to the CALENDAR_LOCALE provider, then to zh-Hant-TW. */
  readonly locale = input<CalendarLocale | undefined>(undefined);
  /** Overrides the locale's first day of the week (0 = Sunday … 6 = Saturday). */
  readonly weekStartsOn = input<Day | undefined>(undefined);
  readonly size = input<CalendarSize>('md');
  readonly ariaLabel = input<string | undefined>();
  readonly ariaLabelledBy = input<string | undefined>();
  readonly ariaDescribedBy = input<string | undefined>();
  /** Accessible name of the trailing calendar button. */
  readonly openLabel = input('選擇日期');
  /** Accessible name of the calendar dialog. */
  readonly dialogLabel = input('選擇日期');
  readonly prevMonthLabel = input('上一月');
  readonly nextMonthLabel = input('下一月');

  /** Committed value changes (pick, valid typed text, cleared text). */
  readonly selectedDateChange = output<Date | null>();
  /** Parse/validation state of the typed text after each commit (null = ok). */
  readonly parseErrorChange = output<DateFieldParseError | null>();
  readonly openedChange = output<boolean>();

  private readonly inputEl = viewChild.required<ElementRef<HTMLInputElement>>('inputEl');
  private readonly triggerEl = viewChild.required<ElementRef<HTMLButtonElement>>('triggerEl');
  private readonly calendar = viewChild(CalendarComponent);

  protected readonly positions = PANEL_POSITIONS;
  protected readonly scrollStrategy = inject(Overlay).scrollStrategies.reposition();
  protected readonly panelId = this.idGenerator.getId('sanring-date-field-panel-', true);
  protected readonly triggerClass = DATE_FIELD_TRIGGER_CLASS;

  private readonly _value = signal<DateFieldValue>(null);
  private readonly _parseError = signal<DateFieldParseError | null>(null);
  private readonly _isOpen = signal(false);
  protected readonly text = signal('');

  /** Current committed value. */
  readonly value = this._value.asReadonly();
  /** Current parse error of the typed text (null = none). */
  readonly parseError = this._parseError.asReadonly();
  readonly isOpen = this._isOpen.asReadonly();

  readonly isDisabled = computed(() => this.disabled() || this.disabledState());

  /** Typed-text error, or a written value that violates min/max/disabledDates. */
  protected readonly valueError = computed<DateFieldParseError | null>(() => {
    const textError = this._parseError();
    if (textError !== null) return textError;
    const value = this._value();
    if (value === null) return null;
    return parseDateText(formatDateText(value, this.format()), this.format(), {
      min: this.min(),
      max: this.max(),
      disabled: this.disabledDates(),
    }).error;
  });

  protected readonly isInvalid = computed(() => {
    this._stateVersion();
    return this.invalid() || this.valueError() !== null || this.errorState;
  });

  protected readonly resolvedLocale = computed<CalendarLocale>(() => {
    const locale = this.locale() ?? this.injectedLocale ?? CALENDAR_LOCALE_ZH_HANT_TW;
    const weekStartsOn = this.weekStartsOn();
    return weekStartsOn === undefined ? locale : withWeekStartsOn(locale, weekStartsOn);
  });

  protected readonly computedAriaDescribedBy = this.makeComputedAriaDescribedBy(
    this.ariaDescribedBy,
  );

  protected readonly hostClass = computed(() => cn('block w-full', this.class()));
  protected readonly inputClass = computed(() =>
    cn(DATE_FIELD_INPUT_CLASS, this.isInvalid() && DATE_FIELD_INPUT_ERROR_CLASS),
  );
  protected readonly panelClass = computed(() =>
    cn(OVERLAY_SURFACE_CLASS, 'animate-popover-in', DATE_FIELD_PANEL_CLASS),
  );

  private onValidatorChange: () => void = () => {};

  constructor() {
    super();
    // Re-run form validation whenever the error state changes (typed text,
    // or min/max/disabledDates inputs changing under an existing value).
    effect(() => {
      this.valueError();
      untracked(() => this.onValidatorChange());
    });
    // Re-format the displayed text when the format changes (only if the text
    // currently mirrors the value, i.e. there is no pending invalid input).
    effect(() => {
      const pattern = this.format();
      untracked(() => {
        if (this._parseError() === null) this.text.set(formatDateText(this._value(), pattern));
      });
    });
    effect(() => {
      if (this.isDisabled() || this.readonly()) untracked(() => this.close(false));
    });
  }

  // --- SanringFieldControl host contract -------------------------------------------------

  get fieldValue(): DateFieldValue {
    return this._value();
  }

  get fieldEmpty(): boolean {
    return this.text() === '';
  }

  get fieldDisabled(): boolean {
    return this.isDisabled();
  }

  protected override hasInputRequired(): boolean {
    return this.required();
  }

  focus(options?: FocusOptions): void {
    this.inputEl().nativeElement.focus(options);
  }

  // --- ControlValueAccessor / Validator --------------------------------------------------

  override writeValue(value: DateFieldValue): void {
    const date = value instanceof Date && !Number.isNaN(value.getTime()) ? value : null;
    this._value.set(date);
    this._parseError.set(null);
    this.text.set(formatDateText(date, this.format()));
    this.emitStateChanges();
  }

  validate(): ValidationErrors | null {
    const error = this.valueError();
    return error === null ? null : { sanringDateField: { error } };
  }

  registerOnValidatorChange(fn: () => void): void {
    this.onValidatorChange = fn;
  }

  // --- Panel ----------------------------------------------------------------------------

  open(): void {
    if (this.isDisabled() || this.readonly() || this._isOpen()) return;
    // Commit pending typed text first so the calendar opens on what was typed.
    this.commitText();
    this._isOpen.set(true);
    this.openedChange.emit(true);
  }

  /** Closes the panel; `restoreFocus` returns focus to the calendar button. */
  close(restoreFocus = true): void {
    if (!this._isOpen()) return;
    this._isOpen.set(false);
    this.openedChange.emit(false);
    if (restoreFocus) this.triggerEl().nativeElement.focus();
  }

  toggle(): void {
    if (this._isOpen()) this.close();
    else this.open();
  }

  protected onPanelAttach(): void {
    afterNextRender(
      () => {
        const calendar = this.calendar();
        if (!calendar) return;
        calendar.writeValue(this._value());
        calendar.focusDate(this._value() ?? this.today());
        calendar.focus();
      },
      { injector: this.injector },
    );
  }

  protected onPanelDetach(): void {
    // CDK detaches on scroll-close / outside dispatch too — keep state in sync.
    if (this._isOpen()) {
      this._isOpen.set(false);
      this.openedChange.emit(false);
    }
  }

  protected onOutsideClick(event: MouseEvent): void {
    // A click on the field itself (e.g. the trigger button) is handled by its own listener.
    const target = event.target as Node | null;
    if (target && this.elementRef.nativeElement.contains(target)) return;
    this.close(false);
  }

  protected onPanelKeydown(event: KeyboardEvent): void {
    if (event.key !== 'Escape') return;
    // In range-draft mode the calendar consumes Escape itself (preventDefault);
    // this field is single-select, so Escape always closes.
    event.preventDefault();
    event.stopPropagation();
    this.close(true);
  }

  protected onDatePicked(date: Date): void {
    this.commitValue(date);
    this.close(true);
  }

  // --- Typed text -----------------------------------------------------------------------

  protected onInput(event: Event): void {
    this.text.set((event.target as HTMLInputElement).value);
    this.emitStateChanges();
  }

  protected onInputKeydown(event: KeyboardEvent): void {
    if (event.key === 'Enter') {
      this.commitText();
    } else if (event.key === 'ArrowDown' && event.altKey) {
      event.preventDefault();
      this.open();
    }
  }

  protected onInputBlur(): void {
    this.commitText();
    this.onBlur();
  }

  /** Parses the current text and commits it (or records the parse error). */
  commitText(): void {
    const text = this.text();
    // Unchanged display text of the current value: nothing to do.
    if (this._parseError() === null && text === formatDateText(this._value(), this.format())) {
      return;
    }
    const result = parseDateText(text, this.format(), {
      min: this.min(),
      max: this.max(),
      disabled: this.disabledDates(),
    });
    if (result.error !== null) {
      this.setParseError(result.error);
      if (this._value() !== null) {
        this._value.set(null);
        this.onChange(null);
        this.selectedDateChange.emit(null);
      }
      this.emitStateChanges();
      return;
    }
    this.commitValue(result.date);
  }

  private commitValue(date: Date | null): void {
    this.setParseError(null);
    this.text.set(formatDateText(date, this.format()));
    const previous = this._value();
    const changed = previous?.getTime() !== date?.getTime();
    this._value.set(date);
    if (changed) {
      this.onChange(date);
      this.selectedDateChange.emit(date);
    }
    this.emitStateChanges();
  }

  private setParseError(error: DateFieldParseError | null): void {
    if (this._parseError() === error) return;
    this._parseError.set(error);
    this.parseErrorChange.emit(error);
  }
}
