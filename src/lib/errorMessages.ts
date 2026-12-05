import {
  COMPANY_NAME_MAX,
  LABEL_MAX,
  LINE_LABEL_MAX,
  MAX_LINES_PER_COMPANY,
  MAX_TREE_DEPTH,
  NOTE_MAX,
  PHONE_NUMBER_MAX,
  PHONE_NUMBER_MIN,
} from '../config/limits';
import { he } from '../strings/he';
import type { TreeError, ValidationCode } from './validation';

type Field = 'name' | 'label' | 'phone' | 'option' | 'note';
const FIELD_MAX: Record<Field, number> = {
  name: COMPANY_NAME_MAX,
  label: LINE_LABEL_MAX,
  phone: PHONE_NUMBER_MAX,
  option: LABEL_MAX,
  note: NOTE_MAX,
};

// Turns a validation code into the Hebrew message for a field.
export const errorMessage = (code: ValidationCode, field: Field): string => {
  const max = FIELD_MAX[field];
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
    case 'empty_submenu':
      return he.editor.emptySubmenu;
    case 'too_deep':
      return he.editor.tooDeep(MAX_TREE_DEPTH);
    case 'wipes_menu':
      return he.editor.wipesMenu;
    default:
      return he.errors.saveFailed;
  }
};

export const treeErrorMessage = (error: TreeError): string =>
  errorMessage(error.code, error.field === 'note' ? 'note' : 'option');
