import React, { useState } from 'react';
import { updateLineDetails } from '../firebase/companies';
import { useCompanies } from '../hooks/useCompanies';
import { validateLineInput } from '../lib/validation';
import { he } from '../strings/he';
import type { Company, PhoneLine } from '../types';
import { Button } from './Button';
import NumberFields from './NumberFields';
import { BottomSheet } from './Overlays';
import styles from './DetailsSheet.module.css';

interface LineDetailsSheetProps {
  company: Company;
  line: PhoneLine;
  onSaved: (company: Company) => void;
  onClose: () => void;
}

// The A2 form, inside a sheet, for a number that already exists.
const LineDetailsSheet: React.FC<LineDetailsSheetProps> = ({ company, line, onSaved, onClose }) => {
  const { state } = useCompanies();
  const companies = state.status === 'ready' ? state.companies : [];

  const [phoneNumber, setPhoneNumber] = useState(line.phoneNumber);
  const [label, setLabel] = useState(line.label);
  const [submitted, setSubmitted] = useState(false);
  const [saving, setSaving] = useState(false);
  const [saveFailed, setSaveFailed] = useState(false);

  const otherLines = company.lines.filter((candidate) => candidate.id !== line.id);
  const errors = validateLineInput({ phoneNumber, label }, otherLines);

  const submit = async (event: React.FormEvent) => {
    event.preventDefault();
    if (saving) return;
    if (Object.keys(errors).length > 0) {
      setSubmitted(true);
      return;
    }
    setSaving(true);
    setSaveFailed(false);
    try {
      onSaved(await updateLineDetails(company.id, line.id, { label, phoneNumber }));
    } catch (error) {
      console.error('Saving number details failed', error);
      setSaveFailed(true);
      setSaving(false);
    }
  };

  return (
    <BottomSheet open title={he.editor.editLine} onClose={onClose}>
      <form className={styles.form} onSubmit={submit} noValidate>
        <NumberFields
          phoneNumber={phoneNumber}
          label={label}
          onPhoneNumberChange={setPhoneNumber}
          onLabelChange={setLabel}
          errors={submitted ? errors : {}}
          companies={companies}
          ignoreCompanyId={company.id}
        />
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

export default LineDetailsSheet;
