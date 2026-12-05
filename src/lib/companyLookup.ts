import type { Company } from '../types';
import { normalizeText } from './search';
import { normalizePhoneNumber } from './validation';

const MIN_SIMILAR_LENGTH = 3;

// A company whose name is the same as, or contains / is contained in, the typed name.
export const findSimilarCompany = <T extends Pick<Company, 'name' | 'nameEn'>>(
  companies: readonly T[],
  name: string
): T | undefined => {
  const typed = normalizeText(name);
  if (typed.length < MIN_SIMILAR_LENGTH) return undefined;
  const isSimilar = (existing: string) => {
    const other = normalizeText(existing);
    if (other === typed) return true;
    return (
      other.length >= MIN_SIMILAR_LENGTH && (other.includes(typed) || typed.includes(other))
    );
  };
  return companies.find(
    (company) => isSimilar(company.name) || (!!company.nameEn && isSimilar(company.nameEn))
  );
};

// The company that already has this phone number on one of its lines.
export const findCompanyByPhone = <T extends Pick<Company, 'lines'>>(
  companies: readonly T[],
  phoneNumber: string
): T | undefined => {
  const target = normalizePhoneNumber(phoneNumber);
  if (!target) return undefined;
  return companies.find((company) =>
    company.lines.some((line) => normalizePhoneNumber(line.phoneNumber) === target)
  );
};
