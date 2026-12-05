import type { Company } from '../types';
import { matchesQuery } from './search';

type Named = Pick<Company, 'name' | 'nameEn'>;

export const sortCompanies = <T extends Named>(companies: readonly T[]): T[] =>
  [...companies].sort((a, b) => a.name.localeCompare(b.name, 'he'));

// An empty query keeps everyone. Matches the Hebrew or the English name.
export const filterCompanies = <T extends Named>(companies: readonly T[], query: string): T[] => {
  if (!query.trim()) return [...companies];
  return companies.filter(
    (company) =>
      matchesQuery(company.name, query) || (!!company.nameEn && matchesQuery(company.nameEn, query))
  );
};
