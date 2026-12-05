import React from 'react';
import { he } from '../strings/he';
import { BackIcon, CloseIcon } from './icons';
import styles from './ScreenHeader.module.css';

interface ScreenHeaderProps {
  title?: React.ReactNode;
  subtitle?: React.ReactNode;
  onBack?: () => void;
  onClose?: () => void;
  backLabel?: string;
  closeLabel?: string;
}

// Back arrow on the right, title in the middle, close (or nothing) on the left.
const ScreenHeader: React.FC<ScreenHeaderProps> = ({
  title,
  subtitle,
  onBack,
  onClose,
  backLabel = he.common.back,
  closeLabel = he.common.close,
}) => (
  <header className={styles.header}>
    {onBack ? (
      <button type="button" className={styles.iconButton} onClick={onBack} aria-label={backLabel}>
        <BackIcon />
      </button>
    ) : (
      <span />
    )}
    <div className={styles.center}>
      {title && <h2 className={styles.title}>{title}</h2>}
      {subtitle && <p className={styles.subtitle}>{subtitle}</p>}
    </div>
    {onClose ? (
      <button type="button" className={styles.iconButton} onClick={onClose} aria-label={closeLabel}>
        <CloseIcon />
      </button>
    ) : (
      <span />
    )}
  </header>
);

export default ScreenHeader;
