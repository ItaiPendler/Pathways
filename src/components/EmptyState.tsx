import React from 'react';
import styles from './EmptyState.module.css';

interface EmptyStateProps {
  icon: React.ReactNode;
  title: string;
  text?: string;
  children?: React.ReactNode; // the buttons, pinned to the bottom
}

// Used for "no menu yet" and "company not found".
const EmptyState: React.FC<EmptyStateProps> = ({ icon, title, text, children }) => (
  <div className={styles.state}>
    <div className={styles.content}>
      <div className={styles.icon}>{icon}</div>
      <h1 className={styles.title}>{title}</h1>
      {text && <p className={styles.text}>{text}</p>}
    </div>
    {children && <div className={styles.actions}>{children}</div>}
  </div>
);

export default EmptyState;
