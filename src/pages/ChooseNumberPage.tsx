import React, { useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import CompanyBadge from '../components/CompanyBadge';
import CompanyDetailsSheet from '../components/CompanyDetailsSheet';
import { LinkButton } from '../components/Button';
import { ChevronIcon, PencilIcon, PlusIcon } from '../components/icons';
import ScreenHeader from '../components/ScreenHeader';
import LineDetailsSheet from '../components/LineDetailsSheet';
import { he } from '../strings/he';
import type { Company, PhoneLine } from '../types';
import CompanyGate from './CompanyGate';
import styles from './pages.module.css';

const ChooseNumber: React.FC<{ company: Company }> = ({ company: loaded }) => {
  const navigate = useNavigate();
  const [company, setCompany] = useState(loaded);
  const [editing, setEditing] = useState(false);
  const [editingLine, setEditingLine] = useState<PhoneLine | null>(null);

  return (
    <div className={styles.page}>
      <ScreenHeader onBack={() => navigate('/')} />
      <div className={styles.companyRow}>
        <CompanyBadge icon={company.icon} />
        <p className={styles.companyName}>{company.name}</p>
        <button type="button" className={`${styles.iconAction} ${styles.pushEnd}`} aria-label={he.editor.editCompany} onClick={() => setEditing(true)}>
          <PencilIcon />
        </button>
      </div>
      <h1 className={styles.title}>{he.chooseNumber.title}</h1>
      <ul className={styles.lineList}>
        {company.lines.map((line) => (
          <li key={line.id} className={styles.lineItem}>
            <Link className={styles.lineCard} to={`/c/${company.id}/${line.id}`}>
              <span className={styles.lineText}>
                <span className={styles.lineLabel}>{line.label}</span>
                <bdi dir="ltr" className={styles.linePhone}>
                  {line.phoneNumber}
                </bdi>
              </span>
              <ChevronIcon className={styles.lineChevron} />
            </Link>
            <button type="button" className={styles.iconAction} aria-label={he.editor.editLine} onClick={() => setEditingLine(line)}>
              <PencilIcon />
            </button>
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
      {editingLine && (
        <LineDetailsSheet
          company={company}
          line={editingLine}
          onSaved={(updated) => {
            setCompany(updated);
            setEditingLine(null);
          }}
          onClose={() => setEditingLine(null)}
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
