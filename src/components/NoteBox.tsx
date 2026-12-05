import React from 'react';
import { InfoIcon } from './icons';
import styles from './NoteBox.module.css';

// A gray box for a note, e.g. "you'll be asked to enter your ID".
const NoteBox: React.FC<{ children: React.ReactNode }> = ({ children }) => (
  <div className={styles.box}>
    <InfoIcon className={styles.icon} />
    <p className={styles.text}>{children}</p>
  </div>
);

export default NoteBox;
