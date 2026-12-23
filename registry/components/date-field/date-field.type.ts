import type { DateTextParseError } from '@sanring/date-picker-core';

/** Why the typed text was rejected (`null` = accepted or empty). Re-exported from date-picker-core. */
export type DateFieldParseError = DateTextParseError;

/** Value of `sanring-date-field`: a local-midnight Date, or null when empty / invalid. */
export type DateFieldValue = Date | null;

/** Error object the date field's built-in validator puts on the form control. */
export interface DateFieldValidationError {
  sanringDateField: { error: Exclude<DateFieldParseError, null> };
}
