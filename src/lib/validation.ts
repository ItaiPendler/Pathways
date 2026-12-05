import {
  COMPANY_NAME_MAX,
  LABEL_MAX,
  LINE_LABEL_MAX,
  MAX_LINES_PER_COMPANY,
  MAX_OPTIONS_PER_LEVEL,
  MAX_TREE_DEPTH,
  NOTE_MAX,
  PHONE_NUMBER_MAX,
  PHONE_NUMBER_MIN,
} from '../config/limits';
import type { MenuNode, PhoneLine } from '../types';
import { isKeypadKey } from './tree';

export type ValidationCode =
  | 'required'
  | 'too_long'
  | 'too_short'
  | 'invalid_chars'
  | 'duplicate'
  | 'invalid_key'
  | 'duplicate_key'
  | 'too_many_options'
  | 'too_deep'
  | 'empty_submenu'
  | 'unexpected_children'
  | 'too_many_lines'
  | 'wipes_menu';

export interface TreeError {
  code: ValidationCode;
  path: string[]; // keys leading to the option with the problem; [] = the top level
  field: 'key' | 'label' | 'note' | 'after' | 'children';
}

const validateText = (value: string, max: number): ValidationCode | null => {
  const text = value.trim();
  if (text.length === 0) return 'required';
  if (text.length > max) return 'too_long';
  return null;
};

export const validateCompanyName = (name: string) => validateText(name, COMPANY_NAME_MAX);

export const validateLineLabel = (label: string) => validateText(label, LINE_LABEL_MAX);

export const validateOptionLabel = (label: string) => validateText(label, LABEL_MAX);

export const validateOptionNote = (note: string): ValidationCode | null =>
  note.trim().length > NOTE_MAX ? 'too_long' : null;

export const validatePhoneNumber = (phoneNumber: string): ValidationCode | null => {
  if (phoneNumber.trim().length === 0) return 'required';
  if (!/^[0-9*+\- ]+$/.test(phoneNumber)) return 'invalid_chars';
  if (phoneNumber.length < PHONE_NUMBER_MIN) return 'too_short';
  if (phoneNumber.length > PHONE_NUMBER_MAX) return 'too_long';
  return null;
};

// Dashes and spaces don't make two numbers different.
export const normalizePhoneNumber = (phoneNumber: string): string =>
  phoneNumber.replace(/[\s-]/g, '');

export const isDuplicatePhoneNumber = (
  phoneNumber: string,
  lines: readonly Pick<PhoneLine, 'id' | 'phoneNumber'>[],
  ignoreLineId?: string
): boolean => {
  const target = normalizePhoneNumber(phoneNumber);
  return lines.some((line) => line.id !== ignoreLineId && normalizePhoneNumber(line.phoneNumber) === target);
};

export const validateLinesCount = (count: number): ValidationCode | null =>
  count > MAX_LINES_PER_COMPANY ? 'too_many_lines' : null;

export interface LineInputErrors {
  phoneNumber?: ValidationCode;
  label?: ValidationCode;
}

// `existingLines` are the company's other numbers, used for the duplicate check.
export const validateLineInput = (
  input: { phoneNumber: string; label: string },
  existingLines: readonly Pick<PhoneLine, 'id' | 'phoneNumber'>[] = []
): LineInputErrors => {
  const errors: LineInputErrors = {};
  const phoneError = validatePhoneNumber(input.phoneNumber);
  if (phoneError) errors.phoneNumber = phoneError;
  else if (isDuplicatePhoneNumber(input.phoneNumber, existingLines)) errors.phoneNumber = 'duplicate';
  const labelError = validateLineLabel(input.label);
  if (labelError) errors.label = labelError;
  return errors;
};

export const validateTree = (tree: MenuNode[]): TreeError[] => {
  const errors: TreeError[] = [];

  const visit = (level: MenuNode[], parentPath: string[]) => {
    if (parentPath.length >= MAX_TREE_DEPTH) {
      errors.push({ code: 'too_deep', path: parentPath, field: 'children' });
      return;
    }
    if (level.length > MAX_OPTIONS_PER_LEVEL) {
      errors.push({ code: 'too_many_options', path: parentPath, field: 'children' });
    }
    const seen = new Set<string>();
    for (const node of level) {
      const path = [...parentPath, node.key];
      if (!isKeypadKey(node.key)) {
        errors.push({ code: 'invalid_key', path, field: 'key' });
      } else if (seen.has(node.key)) {
        errors.push({ code: 'duplicate_key', path, field: 'key' });
      }
      seen.add(node.key);

      const labelError = validateText(node.label, LABEL_MAX);
      if (labelError) errors.push({ code: labelError, path, field: 'label' });
      if (node.note && node.note.length > NOTE_MAX) {
        errors.push({ code: 'too_long', path, field: 'note' });
      }

      if (node.after === 'submenu') {
        if (node.children.length === 0) {
          errors.push({ code: 'empty_submenu', path, field: 'children' });
        } else {
          visit(node.children, path);
        }
      } else if (node.children.length > 0) {
        errors.push({ code: 'unexpected_children', path, field: 'children' });
      }
    }
  };

  visit(tree, []);
  return errors;
};

// A menu that has options can never be saved as empty.
export const wouldWipeMenu = (savedTree: MenuNode[], nextTree: MenuNode[]): boolean =>
  savedTree.length > 0 && nextTree.length === 0;
