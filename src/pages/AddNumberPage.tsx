import React, { useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { Button } from '../components/Button';
import CompanyBadge from '../components/CompanyBadge';
import NumberFields from '../components/NumberFields';
import ScreenHeader from '../components/ScreenHeader';
import { MAX_LINES_PER_COMPANY } from '../config/limits';
import { addLine } from '../firebase/companies';
import { useCompanies } from '../hooks/useCompanies';
import { errorMessage } from '../lib/errorMessages';
import { validateLineInput } from '../lib/validation';
import { he } from '../strings/he';
import type { Company } from '../types';
import CompanyGate from './CompanyGate';
import styles from './pages.module.css';

const AddNumber: React.FC<{ company: Company }> = ({ company }) => {
  const navigate = useNavigate();
  const { state } = useCompanies();
  const companies = state.status === 'ready' ? state.companies : [];

  const [phoneNumber, setPhoneNumber] = useState('');
  const [label, setLabel] = useState('');
  const [submitted, setSubmitted] = useState(false);
  const [saving, setSaving] = useState(false);
  const [saveFailed, setSaveFailed] = useState(false);

  const full = company.lines.length >= MAX_LINES_PER_COMPANY;
  const errors = validateLineInput({ phoneNumber, label }, company.lines);
  const companyPage = `/c/${company.id}`;

  const submit = async (event: React.FormEvent) => {
    event.preventDefault();
    if (saving || full) return;
    if (Object.keys(errors).length > 0) {
      setSubmitted(true);
      return;
    }
    setSaving(true);
    setSaveFailed(false);
    try {
      const lineId = await addLine(company.id, { label, phoneNumber });
      navigate(`${companyPage}/${lineId}/edit`, { replace: true });
    } catch (error) {
      console.error('Adding number failed', error);
      setSaveFailed(true);
      setSaving(false);
    }
  };

  return (
    <div className={styles.page}>
      <ScreenHeader
        title={he.addNumber.header}
        onBack={() => navigate(companyPage)}
        onClose={() => navigate(companyPage)}
      />
      <form className={styles.form} onSubmit={submit} noValidate>
        <div className={styles.companyRow}>
          <CompanyBadge icon={company.icon} />
          <p className={styles.companyName}>{company.name}</p>
        </div>
        <h1 className={styles.title}>{he.numberStep.title}</h1>
        {full ? (
          <p className={styles.formError} role="alert">
            {errorMessage('too_many_lines', 'phone')}
          </p>
        ) : (
          <NumberFields
            phoneNumber={phoneNumber}
            label={label}
            onPhoneNumberChange={setPhoneNumber}
            onLabelChange={setLabel}
            errors={submitted ? errors : {}}
            companies={companies}
            ignoreCompanyId={company.id}
          />
        )}
        {saveFailed && (
          <p className={styles.formError} role="alert">
            {he.errors.saveFailed}
          </p>
        )}
        <div className={styles.formActions}>
          <Button type="submit" disabled={saving || full}>
            {saving ? he.numberStep.saving : he.numberStep.next}
          </Button>
        </div>
      </form>
    </div>
  );
};

const AddNumberPage: React.FC = () => {
  const { companyId } = useParams();
  return <CompanyGate companyId={companyId}>{(company) => <AddNumber company={company} />}</CompanyGate>;
};

export default AddNumberPage;
