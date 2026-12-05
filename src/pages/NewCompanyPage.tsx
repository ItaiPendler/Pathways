import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Button } from '../components/Button';
import CompanyBadge from '../components/CompanyBadge';
import IconPicker from '../components/IconPicker';
import Notice from '../components/Notice';
import NumberFields from '../components/NumberFields';
import ScreenHeader from '../components/ScreenHeader';
import TextField from '../components/TextField';
import { createCompany } from '../firebase/companies';
import { useCompanies } from '../hooks/useCompanies';
import { findSimilarCompany } from '../lib/companyLookup';
import { errorMessage } from '../lib/errorMessages';
import { validateCompanyName, validateLineInput } from '../lib/validation';
import { he } from '../strings/he';
import type { CompanyIcon } from '../types';
import styles from './pages.module.css';

// Two steps on one URL. Going back to step 1 keeps everything that was typed.
const NewCompanyPage: React.FC = () => {
  const navigate = useNavigate();
  const { state } = useCompanies();
  const companies = state.status === 'ready' ? state.companies : [];

  const [step, setStep] = useState<1 | 2>(1);
  const [name, setName] = useState('');
  const [nameEn, setNameEn] = useState('');
  const [icon, setIcon] = useState<CompanyIcon>('bank');
  const [phoneNumber, setPhoneNumber] = useState('');
  const [label, setLabel] = useState('');
  const [submitted, setSubmitted] = useState(false);
  const [saving, setSaving] = useState(false);
  const [saveFailed, setSaveFailed] = useState(false);

  const nameError = validateCompanyName(name);
  const lineErrors = validateLineInput({ phoneNumber, label });
  const similar = findSimilarCompany(companies, name);

  const goToStep = (next: 1 | 2) => {
    setSubmitted(false);
    setStep(next);
  };

  const submitStep1 = (event: React.FormEvent) => {
    event.preventDefault();
    if (nameError) {
      setSubmitted(true);
      return;
    }
    goToStep(2);
  };

  const submitStep2 = async (event: React.FormEvent) => {
    event.preventDefault();
    if (saving) return;
    if (Object.keys(lineErrors).length > 0) {
      setSubmitted(true);
      return;
    }
    setSaving(true);
    setSaveFailed(false);
    try {
      const { companyId, lineId } = await createCompany({
        name,
        nameEn,
        icon,
        line: { label, phoneNumber },
      });
      navigate(`/c/${companyId}/${lineId}/edit`, { replace: true });
    } catch (error) {
      console.error('Creating company failed', error);
      setSaveFailed(true);
      setSaving(false);
    }
  };

  return (
    <div className={styles.page}>
      <ScreenHeader
        title={he.newCompany.header}
        subtitle={he.newCompany.stepOf(step)}
        onBack={() => (step === 1 ? navigate('/') : goToStep(1))}
        onClose={() => navigate('/')}
      />

      {step === 1 ? (
        <form className={styles.form} onSubmit={submitStep1} noValidate>
          <h1 className={styles.title}>{he.newCompany.nameTitle}</h1>
          <TextField
            label={he.newCompany.nameLabel}
            value={name}
            onChange={setName}
            error={submitted && nameError ? errorMessage(nameError, 'name') : undefined}
            autoFocus
          />
          {similar && (
            <Notice to={`/c/${similar.id}`}>
              {he.newCompany.similarBefore}
              <strong>{similar.name}</strong>
              {he.newCompany.similarAfter}
            </Notice>
          )}
          <TextField
            label={he.newCompany.nameEnLabel}
            optionalLabel={he.newCompany.optional}
            value={nameEn}
            onChange={setNameEn}
            placeholder={he.newCompany.nameEnPlaceholder}
            ltr
          />
          <IconPicker value={icon} onChange={setIcon} />
          <div className={styles.formActions}>
            <Button type="submit">{he.newCompany.next}</Button>
          </div>
        </form>
      ) : (
        <form className={styles.form} onSubmit={submitStep2} noValidate>
          <div className={styles.companyRow}>
            <CompanyBadge icon={icon} />
            <p className={styles.companyName}>{name.trim()}</p>
          </div>
          <h1 className={styles.title}>{he.numberStep.title}</h1>
          <NumberFields
            phoneNumber={phoneNumber}
            label={label}
            onPhoneNumberChange={setPhoneNumber}
            onLabelChange={setLabel}
            errors={submitted ? lineErrors : {}}
            companies={companies}
          />
          {saveFailed && (
            <p className={styles.formError} role="alert">
              {he.errors.saveFailed}
            </p>
          )}
          <div className={styles.formActions}>
            <Button type="submit" disabled={saving}>
              {saving ? he.numberStep.saving : he.numberStep.next}
            </Button>
          </div>
        </form>
      )}
    </div>
  );
};

export default NewCompanyPage;
