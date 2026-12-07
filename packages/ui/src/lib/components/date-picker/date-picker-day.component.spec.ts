import { Component, signal } from '@angular/core';
import { OverlayContainer } from '@angular/cdk/overlay';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { FormControl, ReactiveFormsModule } from '@angular/forms';
import { CALENDAR_LOCALE_EN, CALENDAR_TODAY, DateRange } from '@sanring/date-picker-core';

import { expectNoA11yViolations } from '../../../testing/axe-a11y';
import { DatePickerComponent } from './date-picker.component';

const TODAY = new Date(2026, 1, 15);

@Component({
  imports: [DatePickerComponent, ReactiveFormsModule],
  template: `
    <sanring-date-picker
      granularity="day"
      ariaLabel="Visit date"
      [locale]="locale"
      [min]="min()"
      [max]="max()"
      [formControl]="control"
      (selectedDateChange)="selected = $event"
    />
  `,
})
class DayPickerHost {
  readonly locale = CALENDAR_LOCALE_EN;
  readonly control = new FormControl<Date | null>(null);
  readonly min = signal<Date | null>(null);
  readonly max = signal<Date | null>(null);
  selected: Date | null = null;
}

@Component({
  imports: [DatePickerComponent],
  template: `
    <sanring-date-picker
      granularity="day"
      mode="range"
      [locale]="locale"
      (selectedRangeChange)="range = $event"
    />
  `,
})
class DayRangePickerHost {
  readonly locale = CALENDAR_LOCALE_EN;
  range: DateRange | null = null;
}

describe('DatePickerComponent granularity="day"', () => {
  let fixture: ComponentFixture<DayPickerHost>;
  let overlayContainer: OverlayContainer;

  const picker = () => fixture.nativeElement.querySelector('sanring-date-picker') as HTMLElement;
  const calendar = () => picker().querySelector('sanring-calendar') as HTMLElement;
  const day = (label: string) =>
    picker().querySelector(`button[aria-label="${label}"]`) as HTMLButtonElement;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [DayPickerHost, DayRangePickerHost],
      providers: [{ provide: CALENDAR_TODAY, useValue: () => TODAY }],
    }).compileComponents();
    overlayContainer = TestBed.inject(OverlayContainer);
    fixture = TestBed.createComponent(DayPickerHost);
    fixture.detectChanges();
    await fixture.whenStable();
  });

  afterEach(() => overlayContainer.ngOnDestroy());

  it('renders the day calendar instead of the period grid', () => {
    expect(calendar()).not.toBeNull();
    expect(picker().querySelectorAll('button[role="gridcell"]').length).toBe(42);
    expect(picker().querySelector('[sanringdatepickercell]')).toBeNull();
  });

  it('does not add a second tab stop on the host', () => {
    expect(picker().hasAttribute('tabindex')).toBe(false);
    expect(calendar().getAttribute('tabindex')).toBe('0');
  });

  it('forwards picks to the output and the form control', () => {
    day('2026-2-18').click();
    fixture.detectChanges();
    expect(fixture.componentInstance.selected).toEqual(new Date(2026, 1, 18));
    expect(fixture.componentInstance.control.value).toEqual(new Date(2026, 1, 18));
  });

  it('writes the form value into the calendar', async () => {
    fixture.componentInstance.control.setValue(new Date(2026, 1, 20));
    fixture.detectChanges();
    await fixture.whenStable();
    fixture.detectChanges();
    expect(day('2026-2-20').getAttribute('aria-selected')).toBe('true');
  });

  it('keeps arrow keys inside the calendar (host period grid does not react)', () => {
    const event = new KeyboardEvent('keydown', {
      key: 'ArrowRight',
      bubbles: true,
      cancelable: true,
    });
    const bubbled = vi.fn();
    fixture.nativeElement.addEventListener('keydown', bubbled);
    calendar().dispatchEvent(event);
    fixture.detectChanges();
    expect(bubbled).not.toHaveBeenCalled();
    expect(calendar().getAttribute('aria-activedescendant')).not.toBeNull();
  });

  it('lets Escape bubble so an enclosing popover can close', () => {
    const bubbled = vi.fn();
    fixture.nativeElement.addEventListener('keydown', bubbled);
    calendar().dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true }));
    expect(bubbled).toHaveBeenCalled();
  });

  it('forwards min/max to the calendar', async () => {
    fixture.componentInstance.min.set(new Date(2026, 1, 10));
    fixture.componentInstance.max.set(new Date(2026, 1, 20));
    fixture.detectChanges();
    await fixture.whenStable();
    fixture.detectChanges();
    expect(day('2026-2-9').disabled).toBe(true);
    expect(day('2026-2-10').disabled).toBe(false);
    expect(day('2026-2-21').disabled).toBe(true);
  });

  it('marks the form control touched when focus leaves the picker', () => {
    calendar().dispatchEvent(new FocusEvent('focusin', { bubbles: true }));
    calendar().dispatchEvent(new FocusEvent('focusout', { bubbles: true, relatedTarget: null }));
    expect(fixture.componentInstance.control.touched).toBe(true);
  });

  it('supports range mode', () => {
    const rangeFixture = TestBed.createComponent(DayRangePickerHost);
    rangeFixture.detectChanges();
    const el = rangeFixture.nativeElement as HTMLElement;
    (el.querySelector('button[aria-label="2026-2-10"]') as HTMLButtonElement).click();
    rangeFixture.detectChanges();
    (el.querySelector('button[aria-label="2026-2-12"]') as HTMLButtonElement).click();
    rangeFixture.detectChanges();
    expect(rangeFixture.componentInstance.range).toEqual({
      start: new Date(2026, 1, 10),
      end: new Date(2026, 1, 12),
    });
  });

  it('has no axe violations', async () => {
    await expectNoA11yViolations(fixture.nativeElement);
  });
});
