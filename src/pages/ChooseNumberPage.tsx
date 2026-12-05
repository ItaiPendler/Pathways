import React, { useState } from 'react';
import { Link, Navigate, useNavigate, useParams } from 'react-router-dom';
import CompanyBadge from '../components/CompanyBadge';
import CompanyDetailsSheet from '../components/CompanyDetailsSheet';
import { LinkButton } from '../components/Button';
import { ChevronIcon, MoreIcon, PlusIcon } from '../components/icons';
import ScreenHeader from '../components/ScreenHeader';
import { he } from '../strings/he';
import type { Company } from '../types';
import CompanyGate from './CompanyGate';
import styles from './pages.module.css';

const ChooseNumber: React.FC<{ company: Company }> = ({ company: loaded }) => {
  const navigate = useNavigate();
  const [company, setCompany] = useState(loaded);
  const [editing, setEditing] = useState(false);

  // replace: so that going back from the menu returns home, not to this skipped screen.
  if (company.lines.length === 1) {
    return <Navigate replace to={`/c/${company.id}/${company.lines[0].id}`} />;
  }

  return (
    <div className={styles.page}>
      <ScreenHeader onBack={() => navigate('/')} />
      <div className={styles.companyRow}>
        <CompanyBadge icon={company.icon} />
        <p className={styles.companyName}>{company.name}</p>
        <button type="button" className={`${styles.iconAction} ${styles.pushEnd}`} aria-label={he.editor.editCompany} onClick={() => setEditing(true)}>
          <MoreIcon />
        </button>
      </div>
      <h1 className={styles.title}>{he.chooseNumber.title}</h1>
      <ul className={styles.lineList}>
        {company.lines.map((line) => (
          <li key={line.id}>
            <Link className={styles.lineCard} to={`/c/${company.id}/${line.id}`}>
              <span className={styles.lineText}>
                <span className={styles.lineLabel}>{line.label}</span>
                <bdi dir="ltr" className={styles.linePhone}>
                  {line.phoneNumber}
                </bdi>
              </span>
              <ChevronIcon className={styles.lineChevron} />
            </Link>
          </li>
        ))}
      </ul>
      <div className={styles.bottomLink}>
        <LinkButton variant="link" fullWidth={false} to={`/c/${company.id}/new-number`}>
          {he.chooseNumber.addNumber}
        </LinkButton>
        <PlusIcon />
      </div>
      {editing && (
        <CompanyDetailsSheet
          company={company}
          onSaved={(updated) => {
            setCompany(updated);
            setEditing(false);
          }}
          onClose={() => setEditing(false)}
        />
      )}
    </div>
  );
};

const ChooseNumberPage: React.FC = () => {
  const { companyId } = useParams();
  return <CompanyGate companyId={companyId}>{(company) => <ChooseNumber company={company} />}</CompanyGate>;
};

export default ChooseNumberPage;
