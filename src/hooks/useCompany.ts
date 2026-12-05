import { useCallback, useEffect, useState } from 'react';
import { getCompany } from '../firebase/companies';
import type { Company } from '../types';

export type CompanyState =
  | { status: 'loading' }
  | { status: 'error' }
  | { status: 'ready'; company: Company | null }; // null = no such company

export const useCompany = (companyId: string | undefined) => {
  const [state, setState] = useState<CompanyState>({ status: 'loading' });
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    if (!companyId) {
      setState({ status: 'ready', company: null });
      return undefined;
    }
    let cancelled = false;
    setState({ status: 'loading' });
    getCompany(companyId)
      .then((company) => !cancelled && setState({ status: 'ready', company }))
      .catch((error) => {
        console.error('Loading company failed', error);
        if (!cancelled) setState({ status: 'error' });
      });
    return () => {
      cancelled = true;
    };
  }, [companyId, attempt]);

  const retry = useCallback(() => setAttempt((count) => count + 1), []);
  return { state, retry };
};
