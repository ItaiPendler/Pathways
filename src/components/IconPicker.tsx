import React from 'react';
import { COMPANY_ICONS, CompanyIcon } from '../types';
import { he } from '../strings/he';
import styles from './IconPicker.module.css';
import { CompanyGlyph } from './icons';

interface IconPickerProps {
  value: CompanyIcon;
  onChange: (icon: CompanyIcon) => void;
}

// One of the 8 company icons. Real radio buttons, so arrow keys and screen readers work.
const IconPicker: React.FC<IconPickerProps> = ({ value, onChange }) => (
  <fieldset className={styles.fieldset}>
    <legend className={styles.legend}>{he.newCompany.iconLabel}</legend>
    <div className={styles.grid}>
      {COMPANY_ICONS.map((icon) => (
        <label key={icon} className={styles.option}>
          <input
            className={styles.radio}
            type="radio"
            name="company-icon"
            value={icon}
            checked={value === icon}
            onChange={() => onChange(icon)}
          />
          <span className={styles.tile}>
            <CompanyGlyph icon={icon} />
          </span>
          <span className={styles.caption}>{he.companyIcons[icon]}</span>
        </label>
      ))}
    </div>
  </fieldset>
);

export default IconPicker;
