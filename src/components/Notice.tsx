import React from 'react';
import { Link } from 'react-router-dom';
import { ChevronIcon, InfoIcon } from './icons';
import styles from './Notice.module.css';

// A yellow heads-up that links somewhere, e.g. "this company already exists. Open it?".
const Notice: React.FC<{ to: string; children: React.ReactNode }> = ({ to, children }) => (
  <Link className={styles.notice} to={to}>
    <InfoIcon className={styles.icon} />
    <span className={styles.text}>{children}</span>
    <ChevronIcon className={styles.icon} />
  </Link>
);

export default Notice;
