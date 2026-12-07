import { Component, signal } from '@angular/core';
import { OverlayContainer } from '@angular/cdk/overlay';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { FormControl, ReactiveFormsModule } from '@angular/forms';
import { CALENDAR_LOCALE_EN, CALENDAR_TODAY, DisabledInput } from '@sanring/date-picker-core';

import { expectNoA11yViolations } from '../../../testing/axe-a11y';
import { DateFieldComponent } from './date-field.component';
import { DateFieldParseError } from './date-field.type';

const TODAY = new Date(2026, 1, 15); // Sun 15 Feb 2026

@Component({
  imports: [DateFieldComponent, ReactiveFormsModule],
  template: `
    <label for="visit-date">Visit date</label>
    <sanring-date-field
      id="visit-date"
      ariaDescribedBy="visit-help"
      [formControl]="control"
      [locale]="locale"
      [min]="min()"
      [max]="max()"
      [disabledDates]="disabledDates()"
      [readonly]="readonly()"
      [invalid]="invalid()"
      [format]="format()"
      (parseErrorChange)="errors.push($event)"
      (selectedDateChange)="changes.push($event)"
    />
    <p id="visit-help">yyyy/MM/dd</p>
    <button type="button" id="outside">outside</button>
  `,
})
class DateFieldHost {
  readonly control = new FormControl<Date | null>(null);
  readonly locale = CALENDAR_LOCALE_EN;
  readonly min = signal<Date | null>(new Date(2026, 1, 3));
  readonly max = signal<Date | null>(new Date(2026, 2, 20));
  readonly disabledDates = signal<DisabledInput | undefined>(undefined);
  readonly readonly = signal(false);
  readonly invalid = signal(false);
  readonly format = signal('yyyy/MM/dd');
  readonly errors: (DateFieldParseError | null)[] = [];
  readonly changes: (Date | null)[] = [];
}

@Component({
  imports: [DateFieldComponent],
  template: `<sanring-date-field disabled ariaLabel="Start date" />`,
})
class DisabledDateFieldHost {}

describe('DateFieldComponent', () => {
  let overlayContainer: OverlayContainer;
  let fixture: ComponentFixture<DateFieldHost>;
  let host: DateFieldHost;

  const el = () => fixture.nativeElement as HTMLElement;
  const input = () => el().querySelector('input') as HTMLInputElement;
  const trigger = () => el().querySelector('button[aria-haspopup="dialog"]') as HTMLButtonElement;
  const panel = () =>
    overlayContainer.getContainerElement().querySelector('[role="dialog"]') as HTMLElement | null;
  const calendarHost = () => panel()?.querySelector('sanring-calendar') as HTMLElement;
  const focusedCell = () =>
    panel()?.querySelector(
      `#${calendarHost().getAttribute('aria-activedescendant')}`,
    ) as HTMLButtonElement | null;

  async function settle(): Promise<void> {
    fixture.detectChanges();
    await fixture.whenStable();
    fixture.detectChanges();
  }

  function type(text: string): void {
    input().value = text;
    input().dispatchEvent(new Event('input'));
  }

  function key(target: HTMLElement, keyName: string, init: KeyboardEventInit = {}): void {
    target.dispatchEvent(new KeyboardEvent('keydown', { key: keyName, bubbles: true, ...init }));
  }

  async function openPanel(): Promise<void> {
    trigger().click();
    await settle();
    await new Promise((resolve) => setTimeout(resolve));
    await settle();
  }

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [DateFieldHost, DisabledDateFieldHost],
      providers: [{ provide: CALENDAR_TODAY, useValue: () => TODAY }],
    }).compileComponents();
    overlayContainer = TestBed.inject(OverlayContainer);
    fixture = TestBed.createComponent(DateFieldHost);
    host = fixture.componentInstance;
    document.body.appendChild(fixture.nativeElement);
    await settle();
  });

  afterEach(() => {
    fixture.nativeElement.remove();
    overlayContainer.ngOnDestroy();
  });

  describe('rendering and labelling', () => {
    it('puts the id on the text input so an external <label for> works', () => {
      expect(input().id).toBe('visit-date');
      expect(el().querySelector('sanring-date-field')?.hasAttribute('id')).toBe(false);
      expect(el().querySelectorAll('#visit-date').length).toBe(1);
      expect(el().querySelector('label')?.getAttribute('for')).toBe(input().id);
      expect(input().getAttribute('aria-describedby')).toBe('visit-help');
      expect(input().placeholder).toBe('yyyy/MM/dd');
      expect(input().className).toContain('h-14'); // MD3 outlined text field: 56px
    });

    it('labels the trailing calendar button and wires dialog popup state', () => {
      expect(trigger().getAttribute('aria-label')).toBe('選擇日期');
      expect(trigger().getAttribute('aria-expanded')).toBe('false');
      expect(trigger().getAttribute('aria-controls')).toBeNull();
    });

    it('shows the error state when the consuming form marks it invalid (no parse error needed)', async () => {
      expect(input().getAttribute('aria-invalid')).toBeNull();
      host.invalid.set(true);
      await settle();
      expect(input().getAttribute('aria-invalid')).toBe('true');
      host.invalid.set(false);
      await settle();
      expect(input().getAttribute('aria-invalid')).toBeNull();
    });

    it('has no axe violations closed', async () => {
      await expectNoA11yViolations(el());
    });
  });

  describe('typed input', () => {
    it('parses on blur and writes a Date to the form control', async () => {
      type('2026/2/10');
      input().dispatchEvent(new Event('blur'));
      await settle();

      expect(host.control.value).toEqual(new Date(2026, 1, 10));
      expect(input().value).toBe('2026/02/10'); // re-formatted
      expect(host.changes).toEqual([new Date(2026, 1, 10)]);
      expect(input().getAttribute('aria-invalid')).toBeNull();
      expect(host.control.touched).toBe(true);
    });

    it('parses on Enter', async () => {
      type('2026/03/01');
      key(input(), 'Enter');
      await settle();
      expect(host.control.value).toEqual(new Date(2026, 2, 1));
    });

    it('keeps invalid text, flags aria-invalid and reports the parse error', async () => {
      type('2026/02/30');
      key(input(), 'Enter');
      await settle();

      expect(input().value).toBe('2026/02/30');
      expect(input().getAttribute('aria-invalid')).toBe('true');
      expect(host.errors).toEqual(['invalid']);
      expect(host.control.value).toBeNull();
      expect(host.control.errors).toEqual({ sanringDateField: { error: 'invalid' } });
    });

    it.each([
      ['2026/02/02', 'min'],
      ['2026/03/21', 'max'],
    ] as const)('reports %s as %s', async (text, error) => {
      type(text);
      key(input(), 'Enter');
      await settle();
      expect(host.errors).toEqual([error]);
      expect(host.control.errors).toEqual({ sanringDateField: { error } });
    });

    it('reports a disabledDates hit as disabled', async () => {
      host.disabledDates.set(new Date(2026, 1, 20));
      await settle();
      type('2026/02/20');
      key(input(), 'Enter');
      await settle();
      expect(host.errors).toEqual(['disabled']);
    });

    it('clears the error once valid text is committed, and empty text means null', async () => {
      type('nope');
      key(input(), 'Enter');
      await settle();
      type('2026/02/10');
      key(input(), 'Enter');
      await settle();
      expect(host.errors).toEqual(['invalid', null]);
      expect(host.control.valid).toBe(true);

      type('');
      key(input(), 'Enter');
      await settle();
      expect(host.control.value).toBeNull();
      expect(host.control.errors).toBeNull();
    });

    it('uses a custom format for display and parsing', async () => {
      host.format.set('dd.MM.yyyy');
      await settle();
      host.control.setValue(new Date(2026, 1, 5));
      await settle();
      expect(input().value).toBe('05.02.2026');
      type('6.2.2026');
      key(input(), 'Enter');
      await settle();
      expect(host.control.value).toEqual(new Date(2026, 1, 6));
    });
  });

  describe('ControlValueAccessor', () => {
    it('writes the form value into the input', async () => {
      host.control.setValue(new Date(2026, 1, 14));
      await settle();
      expect(input().value).toBe('2026/02/14');
    });

    it('flags a written value outside min/max as invalid', async () => {
      host.control.setValue(new Date(2026, 0, 1));
      await settle();
      expect(host.control.errors).toEqual({ sanringDateField: { error: 'min' } });
      expect(input().getAttribute('aria-invalid')).toBe('true');
    });

    it('disables input and button through the form control', async () => {
      host.control.disable();
      await settle();
      expect(input().disabled).toBe(true);
      expect(trigger().disabled).toBe(true);
    });

    it('readonly keeps the text visible but blocks typing and the panel', async () => {
      host.control.setValue(new Date(2026, 1, 14));
      host.readonly.set(true);
      await settle();
      expect(input().readOnly).toBe(true);
      expect(trigger().disabled).toBe(true);
      expect(input().value).toBe('2026/02/14');
    });

    it('supports the disabled boolean input', () => {
      const disabledFixture = TestBed.createComponent(DisabledDateFieldHost);
      disabledFixture.detectChanges();
      const disabledInput = disabledFixture.nativeElement.querySelector('input');
      expect(disabledInput.disabled).toBe(true);
      expect(disabledInput.getAttribute('aria-label')).toBe('Start date');
    });
  });

  describe('calendar panel', () => {
    it('opens a labelled modal dialog and focuses the selected date', async () => {
      host.control.setValue(new Date(2026, 1, 14));
      await settle();
      await openPanel();

      const dialog = panel()!;
      expect(dialog).not.toBeNull();
      expect(dialog.getAttribute('aria-modal')).toBe('true');
      expect(dialog.getAttribute('aria-label')).toBe('選擇日期');
      expect(trigger().getAttribute('aria-expanded')).toBe('true');
      expect(trigger().getAttribute('aria-controls')).toBe(dialog.id);
      expect(document.activeElement).toBe(calendarHost());
      expect(focusedCell()?.getAttribute('aria-label')).toBe('2026-2-14');
      expect(focusedCell()?.getAttribute('aria-selected')).toBe('true');
    });

    it('focuses today when empty', async () => {
      await openPanel();
      expect(focusedCell()?.getAttribute('aria-label')).toBe('2026-2-15');
    });

    it('focuses the nearest in-range day when today is out of range', async () => {
      host.min.set(new Date(2026, 1, 20));
      await settle();
      await openPanel();
      expect(focusedCell()?.getAttribute('aria-label')).toBe('2026-2-20');
    });

    it('Escape closes the panel and returns focus to the calendar button', async () => {
      await openPanel();
      key(calendarHost(), 'Escape');
      await settle();
      expect(panel()).toBeNull();
      expect(trigger().getAttribute('aria-expanded')).toBe('false');
      expect(document.activeElement).toBe(trigger());
    });

    it('clicking a day fills the input, closes and returns focus', async () => {
      await openPanel();
      const day = panel()!.querySelector('button[aria-label="2026-2-18"]') as HTMLButtonElement;
      day.click();
      await settle();

      expect(host.control.value).toEqual(new Date(2026, 1, 18));
      expect(input().value).toBe('2026/02/18');
      expect(panel()).toBeNull();
      expect(document.activeElement).toBe(trigger());
    });

    it('arrow keys move focus inside the panel and Enter picks the day', async () => {
      host.control.setValue(new Date(2026, 1, 14));
      await settle();
      await openPanel();

      key(calendarHost(), 'ArrowRight');
      await settle();
      expect(focusedCell()?.getAttribute('aria-label')).toBe('2026-2-15');
      key(calendarHost(), 'ArrowDown');
      await settle();
      expect(focusedCell()?.getAttribute('aria-label')).toBe('2026-2-22');
      key(calendarHost(), 'PageDown');
      await settle();
      expect(focusedCell()?.getAttribute('aria-label')).toBe('2026-3-20'); // clamped to max
      key(calendarHost(), 'Enter');
      await settle();

      expect(host.control.value).toEqual(new Date(2026, 2, 20));
      expect(panel()).toBeNull();
      expect(document.activeElement).toBe(trigger());
    });

    it('keyboard focus cannot leave the min bound', async () => {
      await openPanel(); // focus on 15 Feb, min 3 Feb
      key(calendarHost(), 'ArrowUp');
      key(calendarHost(), 'ArrowUp');
      key(calendarHost(), 'ArrowUp');
      await settle();
      expect(focusedCell()?.getAttribute('aria-label')).toBe('2026-2-3');
    });

    it('disables days outside min/max in the grid', async () => {
      await openPanel();
      const before = panel()!.querySelector('button[aria-label="2026-2-2"]') as HTMLButtonElement;
      expect(before.disabled).toBe(true);
    });

    it('Alt+ArrowDown in the input opens the panel', async () => {
      key(input(), 'ArrowDown', { altKey: true });
      await settle();
      await new Promise((resolve) => setTimeout(resolve));
      await settle();
      expect(panel()).not.toBeNull();
    });

    it('re-picking the selected day keeps the value and still closes', async () => {
      host.control.setValue(new Date(2026, 1, 14));
      await settle();
      await openPanel();
      (panel()!.querySelector('button[aria-label="2026-2-14"]') as HTMLButtonElement).click();
      await settle();
      expect(host.control.value).toEqual(new Date(2026, 1, 14));
      expect(panel()).toBeNull();
    });

    it('has no axe violations while open', async () => {
      await openPanel();
      await expectNoA11yViolations(panel()!);
    });
  });
});
