import React from 'react';
import { Button } from '../components/Button';
import { useCompany } from '../hooks/useCompany';
import { useDocumentTitle } from '../hooks/useDocumentTitle';
import { he } from '../strings/he';
import type { Company } from '../types';
import NotFoundPage from './NotFoundPage';
import styles from './pages.module.css';

interface CompanyGateProps {
  companyId: string | undefined;
  children: (company: Company) => React.ReactNode;
}

// Loads the company and shows the loading, error and not-found states for every page that needs it.
const CompanyGate: React.FC<CompanyGateProps> = ({ companyId, children }) => {
  const { state, retry } = useCompany(companyId);
  useDocumentTitle(state.status === 'ready' ? state.company?.name : undefined);

  if (state.status === 'loading') {
    return (
      <div className={styles.page}>
        <p className={styles.centered} role="status">
          {he.common.loading}
        </p>
      </div>
    );
  }
  if (state.status === 'error') {
    return (
      <div className={styles.page}>
        <div className={styles.centered}>
          <p role="alert">{he.common.error}</p>
          <Button variant="outline" fullWidth={false} onClick={retry}>
            {he.retry}
          </Button>
        </div>
      </div>
    );
  }
  if (!state.company) return <NotFoundPage />;
  return <>{children(state.company)}</>;
};

export default CompanyGate;
