import type { Timestamp } from 'firebase/firestore';

// What happens after pressing a key.
export type NodeAfter =
  | 'submenu' // another menu follows (children holds it)
  | 'end' // the path ends here
  | 'agent'; // the path ends here and reaches a human representative

// A single option in a phone menu.
export interface MenuNode {
  id: string;
  key: string; // "0"-"9", "*", or "#"
  label: string;
  note?: string;
  after: NodeAfter;
  children: MenuNode[]; // only used when after === "submenu"; [] otherwise
}

// One phone number of a company, with its own menu.
export interface PhoneLine {
  id: string;
  label: string;
  phoneNumber: string;
  tree: MenuNode[]; // [] = not mapped yet
  updatedAt: Timestamp;
}

export const COMPANY_ICONS = [
  'bank',
  'insurance',
  'health',
  'electricity',
  'cellular',
  'internet',
  'water',
  'other',
] as const;

export type CompanyIcon = typeof COMPANY_ICONS[number];

export interface Company {
  id: string;
  name: string;
  nameEn?: string; // used only for search
  icon: CompanyIcon;
  lines: PhoneLine[]; // at least one
  version: number; // +1 on every save
  createdAt: Timestamp;
  updatedAt: Timestamp;
  lastEditedBy: string; // anonymous auth uid
}
