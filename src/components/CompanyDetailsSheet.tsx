import React, { useState } from 'react';
import { updateCompanyDetails } from '../firebase/companies';
import { errorMessage } from '../lib/errorMessages';
import { validateCompanyName } from '../lib/validation';
import { he } from '../strings/he';
import type { Company, CompanyIcon } from '../types';
import { Button } from './Button';
import IconPicker from './IconPicker';
import { BottomSheet } from './Overlays';
import TextField from './TextField';
import styles from './DetailsSheet.module.css';

interface CompanyDetailsSheetProps {
  company: Company;
  onSaved: (company: Company) => void;
  onClose: () => void;
}

// The A1 form, inside a sheet, for a company that already exists.
const CompanyDetailsSheet: React.FC<CompanyDetailsSheetProps> = ({ company, onSaved, onClose }) => {
  const [name, setName] = useState(company.name);
  const [nameEn, setNameEn] = useState(company.nameEn ?? '');
  const [icon, setIcon] = useState<CompanyIcon>(company.icon);
  const [submitted, setSubmitted] = useState(false);
  const [saving, setSaving] = useState(false);
  const [saveFailed, setSaveFailed] = useState(false);

  const nameError = validateCompanyName(name);

  const submit = async (event: React.FormEvent) => {
    event.preventDefault();
    if (saving) return;
    if (nameError) {
      setSubmitted(true);
      return;
    }
    setSaving(true);
    setSaveFailed(false);
    try {
      onSaved(await updateCompanyDetails(company.id, { name, nameEn, icon }));
    } catch (error) {
      console.error('Saving company details failed', error);
      setSaveFailed(true);
      setSaving(false);
    }
  };

  return (
    <BottomSheet open title={he.editor.editCompany} onClose={onClose}>
      <form className={styles.form} onSubmit={submit} noValidate>
        <TextField
          label={he.newCompany.nameLabel}
          value={name}
          onChange={setName}
          error={submitted && nameError ? errorMessage(nameError, 'name') : undefined}
          autoFocus
        />
        <TextField
          label={he.newCompany.nameEnLabel}
          optionalLabel={he.newCompany.optional}
          value={nameEn}
          onChange={setNameEn}
          placeholder={he.newCompany.nameEnPlaceholder}
          ltr
        />
        <IconPicker value={icon} onChange={setIcon} />
        {saveFailed && (
          <p className={styles.error} role="alert">
            {he.errors.saveFailed}
          </p>
        )}
        <Button type="submit" disabled={saving}>
          {saving ? he.numberStep.saving : he.editor.detailsSave}
        </Button>
      </form>
    </BottomSheet>
  );
};

export default CompanyDetailsSheet;
