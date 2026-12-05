import {
  COMPANY_NAME_MAX,
  LINE_LABEL_MAX,
  MAX_LINES_PER_COMPANY,
  PHONE_NUMBER_MAX,
  PHONE_NUMBER_MIN,
} from '../config/limits';
import { he } from '../strings/he';
import type { ValidationCode } from './validation';

// Turns a validation code into the Hebrew message for a field.
export const errorMessage = (code: ValidationCode, field: 'name' | 'label' | 'phone'): string => {
  const max = { name: COMPANY_NAME_MAX, label: LINE_LABEL_MAX, phone: PHONE_NUMBER_MAX }[field];
  switch (code) {
    case 'required':
      return he.errors.required;
    case 'too_long':
      return he.errors.tooLong(max);
    case 'too_short':
      return he.errors.tooShort(PHONE_NUMBER_MIN);
    case 'invalid_chars':
      return he.errors.invalidChars;
    case 'duplicate':
      return he.errors.duplicatePhone;
    case 'too_many_lines':
      return he.errors.tooManyLines(MAX_LINES_PER_COMPANY);
    default:
      return he.errors.saveFailed;
  }
};
