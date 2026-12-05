import React from 'react';
import { he } from '../strings/he';
import { CloseIcon, SearchIcon } from './icons';
import styles from './SearchField.module.css';

interface SearchFieldProps {
  value: string;
  onChange: (value: string) => void;
  placeholder: string;
  label: string;
}

// A pill-shaped search input with a clear button.
const SearchField: React.FC<SearchFieldProps> = ({ value, onChange, placeholder, label }) => (
  <div className={styles.field}>
    <SearchIcon className={styles.icon} />
    <input
      className={styles.input}
      type="search"
      value={value}
      placeholder={placeholder}
      aria-label={label}
      enterKeyHint="search"
      autoComplete="off"
      onChange={(event) => onChange(event.target.value)}
    />
    {value && (
      <button type="button" className={styles.clear} aria-label={he.common.clear} onClick={() => onChange('')}>
        <CloseIcon />
      </button>
    )}
  </div>
);

export default SearchField;
