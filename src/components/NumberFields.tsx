import React from 'react';
import { findCompanyByPhone } from '../lib/companyLookup';
import { errorMessage } from '../lib/errorMessages';
import type { LineInputErrors } from '../lib/validation';
import { he } from '../strings/he';
import type { Company } from '../types';
import Notice from './Notice';
import NoteBox from './NoteBox';
import TextField from './TextField';

interface NumberFieldsProps {
  phoneNumber: string;
  label: string;
  onPhoneNumberChange: (value: string) => void;
  onLabelChange: (value: string) => void;
  errors: LineInputErrors; // pass {} until the user tries to continue
  companies: readonly Company[]; // to warn when another company already has this number
  ignoreCompanyId?: string;
}

// The "what's the number?" fields, shared by "new company" (A2) and "add a number".
const NumberFields: React.FC<NumberFieldsProps> = ({
  phoneNumber,
  label,
  onPhoneNumberChange,
  onLabelChange,
  errors,
  companies,
  ignoreCompanyId,
}) => {
  const owner = findCompanyByPhone(
    companies.filter((company) => company.id !== ignoreCompanyId),
    phoneNumber
  );

  return (
    <>
      <TextField
        label={he.numberStep.phoneLabel}
        value={phoneNumber}
        onChange={onPhoneNumberChange}
        error={errors.phoneNumber && errorMessage(errors.phoneNumber, 'phone')}
        inputMode="tel"
        ltr
        autoFocus
      />
      {owner && (
        <Notice to={`/c/${owner.id}`}>
          {he.numberStep.existsBefore}
          <strong>{owner.name}</strong>
          {he.numberStep.existsAfter}
        </Notice>
      )}
      <TextField
        label={he.numberStep.lineLabel}
        value={label}
        onChange={onLabelChange}
        placeholder={he.numberStep.lineLabelPlaceholder}
        error={errors.label && errorMessage(errors.label, 'label')}
      />
      <NoteBox>{he.numberStep.hint}</NoteBox>
    </>
  );
};

export default NumberFields;
