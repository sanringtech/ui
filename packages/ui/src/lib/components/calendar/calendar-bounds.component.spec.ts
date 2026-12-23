import { Component, signal } from '@angular/core';
import { OverlayContainer } from '@angular/cdk/overlay';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { CALENDAR_LOCALE_EN, CALENDAR_TODAY } from '@sanring/date-picker-core';

import { CalendarComponent } from './calendar.component';

const TODAY = new Date(2026, 1, 15);

@Component({
  imports: [CalendarComponent],
  template: `
    <sanring-calendar
      [locale]="locale"
      [min]="min()"
      [max]="max()"
      prevMonthLabel="Previous month"
      nextMonthLabel="Next month"
      (dateActivated)="activated.push($event)"
    />
  `,
})
class BoundedCalendarHost {
  readonly locale = CALENDAR_LOCALE_EN;
  readonly min = signal<Date | null>(new Date(2026, 1, 3));
  readonly max = signal<Date | null>(new Date(2026, 1, 25));
  readonly activated: Date[] = [];
}

describe('CalendarComponent min/max, dateActivated and focus semantics', () => {
  let fixture: ComponentFixture<BoundedCalendarHost>;
  let overlayContainer: OverlayContainer;
  const el = () => fixture.nativeElement as HTMLElement;
  const calendar = () => el().querySelector('sanring-calendar') as HTMLElement;
  const day = (label: string) =>
    el().querySelector(`button[aria-label="${label}"]`) as HTMLButtonElement;
  const keydown = (key: string) =>
    calendar().dispatchEvent(new KeyboardEvent('keydown', { key, bubbles: true }));

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [BoundedCalendarHost],
      providers: [{ provide: CALENDAR_TODAY, useValue: () => TODAY }],
    }).compileComponents();
    overlayContainer = TestBed.inject(OverlayContainer);
    fixture = TestBed.createComponent(BoundedCalendarHost);
    fixture.detectChanges();
  });

  afterEach(() => overlayContainer.ngOnDestroy());

  it('disables days outside min/max and the month nav buttons at the bounds', () => {
    expect(day('2026-2-2').disabled).toBe(true);
    expect(day('2026-2-3').disabled).toBe(false);
    expect(day('2026-2-26').disabled).toBe(true);
    const prev = el().querySelector('button[aria-label="Previous month"]') as HTMLButtonElement;
    const next = el().querySelector('button[aria-label="Next month"]') as HTMLButtonElement;
    expect(prev.disabled).toBe(true);
    expect(next.disabled).toBe(true);
  });

  it('day cells are not individual tab stops (single tab stop on the host)', () => {
    expect(calendar().getAttribute('tabindex')).toBe('0');
    const cells = Array.from(el().querySelectorAll('button[role="gridcell"]'));
    expect(cells.every((cell) => cell.getAttribute('tabindex') === '-1')).toBe(true);
  });

  it('exposes the focused day via aria-activedescendant', () => {
    expect(calendar().getAttribute('aria-activedescendant')).toBeNull();
    keydown('ArrowRight'); // from today 15 → 16
    fixture.detectChanges();
    const id = calendar().getAttribute('aria-activedescendant')!;
    expect(el().querySelector(`#${id}`)?.getAttribute('aria-label')).toBe('2026-2-16');
  });

  it('emits dateActivated for clicks and Enter on enabled days only', () => {
    day('2026-2-10').click();
    keydown('ArrowRight');
    keydown('Enter');
    fixture.detectChanges();
    expect(fixture.componentInstance.activated).toEqual([
      new Date(2026, 1, 10),
      new Date(2026, 1, 11),
    ]);
  });

  it('does not emit dateActivated for programmatic writes', () => {
    const instance = fixture.debugElement.children[0].componentInstance as CalendarComponent;
    instance.writeValue(new Date(2026, 1, 12));
    fixture.detectChanges();
    expect(fixture.componentInstance.activated).toEqual([]);
  });

  it('focusDate() skips to the nearest enabled day', () => {
    const instance = fixture.debugElement.children[0].componentInstance as CalendarComponent;
    instance.focusDate(new Date(2026, 0, 1)); // clamped to min 3 Feb
    fixture.detectChanges();
    const id = calendar().getAttribute('aria-activedescendant')!;
    expect(el().querySelector(`#${id}`)?.getAttribute('aria-label')).toBe('2026-2-3');
  });
});
