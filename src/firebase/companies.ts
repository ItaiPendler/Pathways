import { collection, doc, getDoc, getDocs, setDoc, Timestamp } from 'firebase/firestore';
import { MAX_LINES_PER_COMPANY } from '../config/limits';
import { isDuplicatePhoneNumber, wouldWipeMenu } from '../lib/validation';
import type { Company, CompanyIcon, MenuNode, PhoneLine } from '../types';
import { ensureAnonymousUser, firestore } from './index';

export const getAllCompanies = async (): Promise<Company[]> => {
  const snapshot = await getDocs(collection(firestore, 'companies'));
  return snapshot.docs.map((d) => ({ ...d.data(), id: d.id }) as Company);
};

// Returns null when the company doesn't exist.
export const getCompany = async (id: string): Promise<Company | null> => {
  const snapshot = await getDoc(doc(firestore, 'companies', id));
  return snapshot.exists() ? ({ ...snapshot.data(), id: snapshot.id } as Company) : null;
};

// The id lives in the document path, not in the document itself.
const toDocument = ({ id: _id, ...data }: Company) => data;

// Every save: version +1, fresh updatedAt, and who edited. The last save wins.
export const saveCompany = async (company: Company): Promise<Company> => {
  const user = await ensureAnonymousUser();
  const next: Company = {
    ...company,
    version: company.version + 1,
    updatedAt: Timestamp.now(),
    lastEditedBy: user.uid,
  };
  await setDoc(doc(firestore, 'companies', company.id), toDocument(next));
  return next;
};

export interface NewLineInput {
  label: string;
  phoneNumber: string;
}

const buildLine = ({ label, phoneNumber }: NewLineInput): PhoneLine => ({
  id: crypto.randomUUID(),
  label: label.trim(),
  phoneNumber: phoneNumber.trim(),
  tree: [],
  updatedAt: Timestamp.now(),
});

export interface NewCompanyInput {
  name: string;
  nameEn?: string;
  icon: CompanyIcon;
  line: NewLineInput;
}

export const createCompany = async (
  input: NewCompanyInput
): Promise<{ companyId: string; lineId: string }> => {
  const user = await ensureAnonymousUser();
  const ref = doc(collection(firestore, 'companies'));
  const now = Timestamp.now();
  const line = buildLine(input.line);
  const nameEn = input.nameEn?.trim();
  const company: Company = {
    id: ref.id,
    name: input.name.trim(),
    ...(nameEn ? { nameEn } : {}),
    icon: input.icon,
    lines: [line],
    version: 1,
    createdAt: now,
    updatedAt: now,
    lastEditedBy: user.uid,
  };
  await setDoc(ref, toDocument(company));
  return { companyId: ref.id, lineId: line.id };
};

export interface CompanyDetails {
  name: string;
  nameEn: string;
  icon: CompanyIcon;
}

const readCompany = async (companyId: string): Promise<Company> => {
  const current = await getCompany(companyId);
  if (!current) throw new Error('Company not found');
  return current;
};

// Changes only the company's own details; its numbers and menus stay as they are now.
export const updateCompanyDetails = async (
  companyId: string,
  details: CompanyDetails
): Promise<Company> => {
  const { nameEn: oldNameEn, ...current } = await readCompany(companyId);
  const nameEn = details.nameEn.trim();
  return saveCompany({
    ...current,
    name: details.name.trim(),
    ...(nameEn ? { nameEn } : {}),
    icon: details.icon,
  });
};

// Changes only one number's phone and label; its menu stays as it is now.
export const updateLineDetails = async (
  companyId: string,
  lineId: string,
  input: NewLineInput
): Promise<Company> => {
  const current = await readCompany(companyId);
  const line = current.lines.find((candidate) => candidate.id === lineId);
  if (!line) throw new Error('Number not found');
  const others = current.lines.filter((candidate) => candidate.id !== lineId);
  if (isDuplicatePhoneNumber(input.phoneNumber, others)) throw new Error('Duplicate number');
  return saveCompany({
    ...current,
    lines: current.lines.map((candidate) =>
      candidate.id === lineId
        ? {
            ...candidate,
            label: input.label.trim(),
            phoneNumber: input.phoneNumber.trim(),
            updatedAt: Timestamp.now(),
          }
        : candidate
    ),
  });
};

// Reads the latest copy first and replaces only this number's menu, so other edits aren't lost.
export const saveLineTree = async (
  companyId: string,
  lineId: string,
  tree: MenuNode[]
): Promise<void> => {
  const current = await getCompany(companyId);
  const line = current?.lines.find((candidate) => candidate.id === lineId);
  if (!current || !line) throw new Error('Number not found');
  if (wouldWipeMenu(line.tree, tree)) throw new Error('Menu can not be emptied');
  await saveCompany({
    ...current,
    lines: current.lines.map((candidate) =>
      candidate.id === lineId ? { ...candidate, tree, updatedAt: Timestamp.now() } : candidate
    ),
  });
};

// Reads the latest copy first, so a number added by someone else a moment ago isn't lost.
export const addLine = async (companyId: string, input: NewLineInput): Promise<string> => {
  const current = await getCompany(companyId);
  if (!current) throw new Error('Company not found');
  if (current.lines.length >= MAX_LINES_PER_COMPANY) throw new Error('Too many numbers');
  if (isDuplicatePhoneNumber(input.phoneNumber, current.lines)) throw new Error('Duplicate number');
  const line = buildLine(input);
  await saveCompany({ ...current, lines: [...current.lines, line] });
  return line.id;
};
