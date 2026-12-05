import { useCallback, useEffect, useState } from 'react';
import { getAllCompanies } from '../firebase/companies';
import type { Company } from '../types';

export type CompaniesState =
  | { status: 'loading' }
  | { status: 'error' }
  | { status: 'ready'; companies: Company[] };

export const useCompanies = () => {
  const [state, setState] = useState<CompaniesState>({ status: 'loading' });
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    let cancelled = false;
    setState({ status: 'loading' });
    getAllCompanies()
      .then((companies) => !cancelled && setState({ status: 'ready', companies }))
      .catch((error) => {
        console.error('Loading companies failed', error);
        if (!cancelled) setState({ status: 'error' });
      });
    return () => {
      cancelled = true;
    };
  }, [attempt]);

  const retry = useCallback(() => setAttempt((count) => count + 1), []);
  return { state, retry };
};
