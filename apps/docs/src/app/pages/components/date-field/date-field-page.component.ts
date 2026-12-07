import { Component, computed, inject, signal } from '@angular/core';
import { FormControl, FormsModule, ReactiveFormsModule } from '@angular/forms';
import {
  CALENDAR_LOCALE_EN,
  CALENDAR_LOCALE_ZH_HANT_TW,
  CalendarLocale,
  DisabledInput,
} from '@sanring/date-picker-core';
import { DateFieldComponent, DateFieldParseError } from '@sanring/ui';
import { getComponentPageSection } from '../../../docs-schema/component-page.utils';
import { I18nService } from '../../../i18n/i18n.service';
import { TranslationKey } from '../../../i18n/translations';
import {
  ComponentPageApiTableComponent,
  ComponentPageCodeBlock,
  ComponentPageCodePreviewer,
  ComponentPageComponent,
  ComponentPageHeaderComponent,
  ComponentPageInstallationComponent,
  ComponentPageKeyboardTableComponent,
  ComponentPageSectionComponent,
  ComponentPageUsageImportsComponent,
} from '../../../layouts/component-page';
import { dateFieldPage, dateFieldPageExamples } from './date-field.docs';

function startOfToday(): Date {
  const now = new Date();
  return new Date(now.getFullYear(), now.getMonth(), now.getDate());
}

const ERROR_KEYS: Record<NonNullable<DateFieldParseError>, TranslationKey> = {
  invalid: 'dateField.demo.error.invalid',
  min: 'dateField.demo.error.min',
  max: 'dateField.demo.error.max',
  disabled: 'dateField.demo.error.disabled',
};

@Component({
  selector: 'app-date-field-page',
  imports: [
    ComponentPageApiTableComponent,
    ComponentPageCodeBlock,
    ComponentPageCodePreviewer,
    ComponentPageComponent,
    ComponentPageHeaderComponent,
    ComponentPageInstallationComponent,
    ComponentPageKeyboardTableComponent,
    ComponentPageSectionComponent,
    ComponentPageUsageImportsComponent,
    DateFieldComponent,
    FormsModule,
    ReactiveFormsModule,
  ],
  template: `
    <app-component-page [sections]="page.sections" [componentId]="page.componentId">
      <app-component-page-header
        [componentId]="page.componentId"
        [title]="i18n.t(page.titleKey)"
        [description]="i18n.t(page.descriptionKey)"
        [registryDeps]="page.registryDeps"
        [ssrSafe]="page.ssrSafe"
        [hasAccessibilityNotes]="true"
        [hasKeyboardSupport]="true"
        [stateModelLabel]="i18n.t('component.header.cva')"
      />

      <app-component-page-section [section]="section('basic')">
        <app-component-page-code-previewer [code]="examples.basic" language="angular-html">
          <div previewer class="grid w-full max-w-[22.5rem] gap-2" data-testid="date-field-basic">
            <label for="date-field-basic" class="text-sm font-medium text-[var(--docs-fg)]">
              {{ i18n.t('dateField.demo.label') }}
            </label>
            <sanring-date-field
              id="date-field-basic"
              [locale]="locale()"
              [openLabel]="openLabel()"
              [dialogLabel]="openLabel()"
              [prevMonthLabel]="prevLabel()"
              [nextMonthLabel]="nextLabel()"
              [(ngModel)]="basicValue"
            />
            <span class="text-sm text-[var(--docs-muted)]">
              {{ i18n.t('dateField.demo.value') }}{{ describe(basicValue) }}
            </span>
          </div>
        </app-component-page-code-previewer>
      </app-component-page-section>

      <app-component-page-section [section]="section('usage')">
        <div class="grid gap-6">
          <app-component-page-usage-imports [code]="examples.usageImport" />
          <app-component-page-code-block [code]="examples.usageMain" language="angular-html" />
        </div>
      </app-component-page-section>

      <app-component-page-section [section]="section('installation')">
        <app-component-page-installation
          componentName="date-field"
          manualSnippet="import { DateFieldComponent } from '@sanring/ui';"
        />
      </app-component-page-section>

      <app-component-page-section [section]="section('example')">
        <div class="grid gap-2">
          <app-component-page-section [section]="section('example-validation')">
            <app-component-page-code-previewer [code]="examples.validation" language="angular-html">
              <div
                previewer
                class="grid w-full max-w-[22.5rem] gap-2"
                data-testid="date-field-validation"
              >
                <label for="date-field-visit" class="text-sm font-medium text-[var(--docs-fg)]">
                  {{ i18n.t('dateField.demo.label') }}
                </label>
                <sanring-date-field
                  id="date-field-visit"
                  ariaDescribedBy="date-field-visit-hint date-field-visit-error"
                  required
                  [formControl]="visit"
                  [min]="today"
                  [max]="inSixtyDays"
                  [disabledDates]="isWeekend"
                  [locale]="locale()"
                  [openLabel]="openLabel()"
                  [dialogLabel]="openLabel()"
                  [prevMonthLabel]="prevLabel()"
                  [nextMonthLabel]="nextLabel()"
                  (parseErrorChange)="visitError.set($event)"
                />
                <p id="date-field-visit-hint" class="text-sm text-[var(--docs-muted)]">
                  {{ i18n.t('dateField.demo.hint') }}
                </p>
                <p
                  id="date-field-visit-error"
                  class="min-h-5 text-sm font-medium text-[var(--docs-error-fg)]"
                  aria-live="polite"
                >
                  {{ visitErrorText() }}
                </p>
                <span class="text-sm text-[var(--docs-muted)]">
                  {{ i18n.t('dateField.demo.value') }}{{ describe(visit.value) }}
                </span>
              </div>
            </app-component-page-code-previewer>
          </app-component-page-section>

          <app-component-page-section [section]="section('example-format')">
            <app-component-page-code-previewer [code]="examples.format" language="angular-html">
              <div previewer class="w-full max-w-[22.5rem]">
                <sanring-date-field
                  format="dd.MM.yyyy"
                  [weekStartsOn]="1"
                  [ariaLabel]="i18n.t('dateField.demo.format')"
                  [locale]="locale()"
                  [openLabel]="openLabel()"
                  [dialogLabel]="openLabel()"
                  [prevMonthLabel]="prevLabel()"
                  [nextMonthLabel]="nextLabel()"
                  [(ngModel)]="formatValue"
                />
              </div>
            </app-component-page-code-previewer>
          </app-component-page-section>
        </div>
      </app-component-page-section>

      <app-component-page-section [section]="section('api')">
        <app-component-page-api-table [rows]="page.apiRows" />
      </app-component-page-section>

      <app-component-page-section [section]="section('accessibility')" />

      <app-component-page-section [section]="section('keyboard')">
        <app-component-page-keyboard-table [rows]="page.keyboardRows" />
      </app-component-page-section>

      <app-component-page-section [section]="section('stateModel')" />
    </app-component-page>
  `,
})
export class DateFieldPageComponent {
  protected readonly page = dateFieldPage;
  protected readonly examples = dateFieldPageExamples;
  protected readonly i18n = inject(I18nService);

  protected readonly locale = computed<CalendarLocale>(() =>
    this.i18n.locale() === 'zh' ? CALENDAR_LOCALE_ZH_HANT_TW : CALENDAR_LOCALE_EN,
  );
  protected readonly openLabel = computed(() =>
    this.i18n.locale() === 'zh' ? '選擇日期' : 'Choose date',
  );
  protected readonly prevLabel = computed(() =>
    this.i18n.locale() === 'zh' ? '上一月' : 'Previous month',
  );
  protected readonly nextLabel = computed(() =>
    this.i18n.locale() === 'zh' ? '下一月' : 'Next month',
  );

  protected readonly today = startOfToday();
  protected readonly inSixtyDays = new Date(
    this.today.getFullYear(),
    this.today.getMonth(),
    this.today.getDate() + 60,
  );
  protected readonly isWeekend: DisabledInput = (date: Date) =>
    date.getDay() === 0 || date.getDay() === 6;

  protected basicValue: Date | null = null;
  protected formatValue: Date | null = new Date(2026, 11, 7);
  protected readonly visit = new FormControl<Date | null>(null);
  protected readonly visitError = signal<DateFieldParseError | null>(null);
  protected readonly visitErrorText = computed(() => {
    const error = this.visitError();
    return error ? this.i18n.t(ERROR_KEYS[error]) : '';
  });

  protected describe(value: Date | null): string {
    if (!value) return this.i18n.t('dateField.demo.empty');
    const month = String(value.getMonth() + 1).padStart(2, '0');
    const day = String(value.getDate()).padStart(2, '0');
    return `${value.getFullYear()}-${month}-${day}`;
  }

  protected section(id: string) {
    return getComponentPageSection(this.page, id);
  }
}
