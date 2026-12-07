import {
  ComponentPageApiRow,
  ComponentPageDefinition,
  ComponentPageKeyboardRow,
} from '../../../docs-schema/component-page.types';

// MD3 docked date picker: https://m3.material.io/components/date-pickers/specs
// and https://m3.material.io/components/date-pickers/guidelines
// Dialog pattern: https://www.w3.org/WAI/ARIA/apg/patterns/dialog-modal/examples/datepicker-dialog/
export const dateFieldPage = {
  componentId: 'date-field',
  titleKey: 'component.dateField',
  descriptionKey: 'dateField.description',
  registryDeps: ['calendar', 'field', 'component-styles', 'cva-base', 'utils'],
  ssrSafe: true,
  sections: [
    {
      id: 'basic',
      titleKey: 'toc.basic',
      descriptionKey: 'dateField.examples.basic.description',
      level: 2,
    },
    { id: 'usage', titleKey: 'toc.usage', descriptionKey: 'dateField.usage.description', level: 2 },
    {
      id: 'installation',
      titleKey: 'sidebar.installation',
      descriptionKey: 'dateField.installation.description',
      level: 2,
    },
    {
      id: 'example',
      titleKey: 'toc.examples',
      descriptionKey: 'dateField.examples.description',
      level: 2,
      children: [
        {
          id: 'example-validation',
          titleKey: 'dateField.demo.validation',
          descriptionKey: 'dateField.demo.validation.description',
          level: 3,
        },
        {
          id: 'example-format',
          titleKey: 'dateField.demo.format',
          descriptionKey: 'dateField.demo.format.description',
          level: 3,
        },
      ],
    },
    {
      id: 'api',
      titleKey: 'toc.apiReference',
      descriptionKey: 'dateField.api.description',
      level: 2,
    },
    {
      id: 'accessibility',
      titleKey: 'toc.accessibility',
      descriptionKey: 'dateField.accessibility.description',
      level: 2,
    },
    {
      id: 'keyboard',
      titleKey: 'toc.keyboard',
      descriptionKey: 'dateField.keyboard.description',
      level: 2,
    },
    {
      id: 'stateModel',
      titleKey: 'toc.stateModel',
      descriptionKey: 'dateField.stateModel.description',
      level: 2,
    },
  ],
  apiRows: [
    {
      property: 'id',
      type: 'string',
      defaultValue: 'auto-generated',
      descriptionKey: 'dateField.api.id.description',
    },
    {
      property: 'format',
      type: 'string',
      defaultValue: "'yyyy/MM/dd'",
      descriptionKey: 'dateField.api.format.description',
    },
    {
      property: 'placeholder',
      type: 'string | undefined',
      defaultValue: 'format',
      descriptionKey: 'dateField.api.placeholder.description',
    },
    {
      property: 'min',
      type: 'Date | null | undefined',
      defaultValue: 'undefined',
      descriptionKey: 'dateField.api.min.description',
    },
    {
      property: 'max',
      type: 'Date | null | undefined',
      defaultValue: 'undefined',
      descriptionKey: 'dateField.api.max.description',
    },
    {
      property: 'disabled',
      type: 'boolean',
      defaultValue: 'false',
      descriptionKey: 'dateField.api.disabled.description',
    },
    {
      property: 'disabledDates',
      type: 'DisabledInput | undefined',
      defaultValue: 'undefined',
      descriptionKey: 'dateField.api.disabledDates.description',
    },
    {
      property: 'readonly',
      type: 'boolean',
      defaultValue: 'false',
      descriptionKey: 'dateField.api.readonly.description',
    },
    {
      property: 'required',
      type: 'boolean',
      defaultValue: 'false',
      descriptionKey: 'dateField.api.required.description',
    },
    {
      property: 'locale',
      type: 'CalendarLocale | undefined',
      defaultValue: 'undefined',
      descriptionKey: 'dateField.api.locale.description',
    },
    {
      property: 'weekStartsOn',
      type: '0–6 | undefined',
      defaultValue: 'undefined',
      descriptionKey: 'dateField.api.weekStartsOn.description',
    },
    {
      property: 'ariaLabel / ariaLabelledBy / ariaDescribedBy',
      type: 'string | undefined',
      defaultValue: 'undefined',
      descriptionKey: 'dateField.api.aria.description',
    },
    {
      property: 'openLabel',
      type: 'string',
      defaultValue: "'選擇日期'",
      descriptionKey: 'dateField.api.openLabel.description',
    },
    {
      property: 'dialogLabel',
      type: 'string',
      defaultValue: "'選擇日期'",
      descriptionKey: 'dateField.api.dialogLabel.description',
    },
    {
      property: 'selectedDateChange',
      type: 'EventEmitter<Date | null>',
      defaultValue: '—',
      descriptionKey: 'dateField.api.selectedDateChange.description',
    },
    {
      property: 'parseErrorChange',
      type: "EventEmitter<'invalid' | 'min' | 'max' | 'disabled' | null>",
      defaultValue: '—',
      descriptionKey: 'dateField.api.parseErrorChange.description',
    },
    {
      property: 'openedChange',
      type: 'EventEmitter<boolean>',
      defaultValue: '—',
      descriptionKey: 'dateField.api.openedChange.description',
    },
    {
      property: 'open()',
      type: '(): void',
      defaultValue: '—',
      descriptionKey: 'dateField.api.open.description',
    },
    {
      property: 'close(restoreFocus?)',
      type: '(restoreFocus = true): void',
      defaultValue: '—',
      descriptionKey: 'dateField.api.close.description',
    },
  ] satisfies readonly ComponentPageApiRow[],
  keyboardRows: [
    { keys: 'Enter', descriptionKey: 'dateField.keyboard.enter' },
    { keys: 'Alt + ↓', descriptionKey: 'dateField.keyboard.altDown' },
    { keys: '↑ / ↓ / ← / →', descriptionKey: 'dateField.keyboard.arrows' },
    { keys: 'Page Up / Page Down', descriptionKey: 'dateField.keyboard.page' },
    { keys: 'Home / End', descriptionKey: 'dateField.keyboard.homeEnd' },
    { keys: 'Escape', descriptionKey: 'dateField.keyboard.escape' },
  ] satisfies readonly ComponentPageKeyboardRow[],
} as const satisfies ComponentPageDefinition;

export const dateFieldPageExamples = {
  basic: `<label for="visit-date">Visit date</label>
<sanring-date-field id="visit-date" [(ngModel)]="visitDate" />`,
  usageImport: `import { Component } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { CALENDAR_LOCALE, CALENDAR_LOCALE_ZH_HANT_TW } from '@sanring/date-picker-core';
import { DateFieldComponent } from './components/ui/date-field';

@Component({
  imports: [DateFieldComponent, FormsModule],
  providers: [{ provide: CALENDAR_LOCALE, useValue: CALENDAR_LOCALE_ZH_HANT_TW }],
})
export class ExampleComponent {
  visitDate: Date | null = null;
}`,
  usageMain: `<label for="visit-date">到訪日期</label>
<sanring-date-field
  id="visit-date"
  [(ngModel)]="visitDate"
  [min]="today"
  [max]="maxDate"
/>`,
  validation: `<label for="visit">Visit date</label>
<sanring-date-field
  id="visit"
  ariaDescribedBy="visit-hint visit-error"
  [formControl]="visit"
  [min]="today"
  [max]="inSixtyDays"
  [disabledDates]="isWeekend"
  (parseErrorChange)="error = $event"
/>
<p id="visit-hint">Format yyyy/MM/dd. Weekdays within the next 60 days.</p>
@if (error) {
  <p id="visit-error" role="alert">{{ messages[error] }}</p>
}`,
  format: `<sanring-date-field format="dd.MM.yyyy" [weekStartsOn]="1" [(ngModel)]="date" />`,
} as const;
