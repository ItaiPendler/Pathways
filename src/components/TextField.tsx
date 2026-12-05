import React, { useId } from 'react';
import styles from './TextField.module.css';

interface TextFieldProps {
  label: string;
  optionalLabel?: string;
  value: string;
  onChange: (value: string) => void;
  placeholder?: string;
  error?: string;
  ltr?: boolean; // for English names and phone numbers
  inputMode?: React.HTMLAttributes<HTMLInputElement>['inputMode'];
  autoFocus?: boolean;
}

const TextField: React.FC<TextFieldProps> = ({
  label,
  optionalLabel,
  value,
  onChange,
  placeholder,
  error,
  ltr,
  inputMode,
  autoFocus,
}) => {
  const id = useId();
  const errorId = `${id}-error`;

  return (
    <div className={styles.field}>
      <label className={styles.label} htmlFor={id}>
        {label}
        {optionalLabel && <span className={styles.optional}> {optionalLabel}</span>}
      </label>
      <input
        id={id}
        className={`${styles.input} ${error ? styles.invalid : ''}`}
        value={value}
        placeholder={placeholder}
        dir={ltr ? 'ltr' : undefined}
        inputMode={inputMode}
        autoFocus={autoFocus}
        autoComplete="off"
        aria-invalid={error ? true : undefined}
        aria-describedby={error ? errorId : undefined}
        onChange={(event) => onChange(event.target.value)}
      />
      {error && (
        <p id={errorId} className={styles.error}>
          {error}
        </p>
      )}
    </div>
  );
};

export default TextField;
