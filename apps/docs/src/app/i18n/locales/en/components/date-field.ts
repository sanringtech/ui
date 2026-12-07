export const dateFieldTranslations = {
  'dateField.description':
    'Material 3 docked date picker: type a date or pick it from a calendar dialog under the field.',
  'dateField.examples.basic.description':
    'Outlined 56px text field with a trailing calendar button. Type 2026/2/3 or open the calendar.',
  'dateField.usage.description':
    'Bind with ngModel or a form control. The value is a local-midnight Date or null.',
  'dateField.installation.description':
    'Add DateFieldComponent from @sanring/ui (needs @sanring/date-picker-core 0.6.0 or later).',
  'dateField.examples.description':
    'Validation, bounds and form integration. The field reports errors; the form renders the message.',
  'dateField.demo.validation': 'Validation and bounds',
  'dateField.demo.validation.description':
    'Only today to 60 days ahead, weekends disabled. Invalid, out-of-range or disabled dates keep the typed text, set aria-invalid and emit parseErrorChange — the message below is rendered by the page, not the component.',
  'dateField.demo.label': 'Visit date',
  'dateField.demo.hint': 'Format yyyy/MM/dd. Weekdays within the next 60 days.',
  'dateField.demo.value': 'Value: ',
  'dateField.demo.empty': 'none',
  'dateField.demo.error.invalid': 'Not a valid date. Use yyyy/MM/dd.',
  'dateField.demo.error.min': 'The date is before the earliest allowed date.',
  'dateField.demo.error.max': 'The date is after the latest allowed date.',
  'dateField.demo.error.disabled': 'That day is not available.',
  'dateField.demo.format': 'Custom format',
  'dateField.demo.format.description':
    'format="dd.MM.yyyy" changes both display and parsing; weekStartsOn=1 starts weeks on Monday.',
  'dateField.api.description': 'DateFieldComponent inputs, outputs and public methods.',
  'dateField.api.id.description': 'Id of the inner text input, so an external <label for> works.',
  'dateField.api.format.description':
    'Display / parse pattern. Tokens yyyy, MM, M, dd, d; other characters are literals. MM/dd also accept one digit.',
  'dateField.api.placeholder.description': 'Placeholder; defaults to the format.',
  'dateField.api.min.description': 'Earliest selectable or typeable day (inclusive).',
  'dateField.api.max.description': 'Latest selectable or typeable day (inclusive).',
  'dateField.api.disabled.description': 'Disables the whole control (input and button).',
  'dateField.api.disabledDates.description':
    'Individual unavailable days: a Date, Date[], { from, to } or predicate (OR-combined).',
  'dateField.api.readonly.description': 'Shows the value but blocks typing and the calendar.',
  'dateField.api.required.description': 'Sets required / aria-required on the input.',
  'dateField.api.locale.description':
    'CalendarLocale for the calendar; falls back to the CALENDAR_LOCALE provider, then zh-Hant-TW.',
  'dateField.api.weekStartsOn.description':
    'Overrides the locale first day of the week (0 = Sunday).',
  'dateField.api.aria.description': 'Accessible name / description for the text input.',
  'dateField.api.openLabel.description': 'Accessible name of the calendar button.',
  'dateField.api.dialogLabel.description': 'Accessible name of the calendar dialog.',
  'dateField.api.selectedDateChange.description': 'Emits the committed Date (or null).',
  'dateField.api.parseErrorChange.description':
    "Emits 'invalid' | 'min' | 'max' | 'disabled' after a rejected commit, null once it is valid again.",
  'dateField.api.openedChange.description': 'Emits when the calendar dialog opens or closes.',
  'dateField.api.open.description': 'Opens the calendar dialog.',
  'dateField.api.close.description':
    'Closes it; restoreFocus returns focus to the calendar button.',
  'dateField.accessibility.description':
    'The id, aria-label, aria-labelledby and aria-describedby land on the text input. The calendar button has aria-haspopup="dialog" and aria-expanded. The panel is role="dialog" with aria-modal="true" and an aria-label (WAI-ARIA APG Date Picker Dialog); focus moves to the selected day (or today / the nearest enabled day), Tab stays inside, and the focused day is exposed through aria-activedescendant. Errors set aria-invalid; show the message yourself and link it with ariaDescribedBy.',
  'dateField.keyboard.description': 'Text input and calendar dialog keys.',
  'dateField.keyboard.enter':
    'In the input: parse the typed text. In the calendar: pick the focused day and close.',
  'dateField.keyboard.altDown': 'In the input: open the calendar.',
  'dateField.keyboard.arrows':
    'Move one day / one week; pages months automatically, never past min/max.',
  'dateField.keyboard.page': 'Same day in the previous / next month.',
  'dateField.keyboard.homeEnd': 'First / last day of the week.',
  'dateField.keyboard.escape': 'Close the calendar and return focus to the calendar button.',
  'dateField.stateModel.description':
    'Implements ControlValueAccessor and Validator. Value type Date | null. A rejected text sets the value to null and the control error { sanringDateField: { error } }.',
} as const;
