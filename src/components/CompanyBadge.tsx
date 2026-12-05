import React from 'react';
import type { CompanyIcon } from '../types';
import styles from './CompanyBadge.module.css';
import { CompanyGlyph } from './icons';

// The company's icon in a rounded gray square.
const CompanyBadge: React.FC<{ icon: CompanyIcon }> = ({ icon }) => (
  <span className={styles.badge} aria-hidden="true">
    <CompanyGlyph icon={icon} />
  </span>
);

export default CompanyBadge;
