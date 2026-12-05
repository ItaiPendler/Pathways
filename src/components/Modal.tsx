import React, { useEffect, useId, useRef } from 'react';
import { createPortal } from 'react-dom';
import { he } from '../strings/he';
import { CloseIcon } from './icons';
import styles from './Modal.module.css';

export interface ModalProps {
  variant: 'sheet' | 'dialog';
  title: string;
  onClose: () => void;
  children: React.ReactNode;
  // Sheet only: a badge before the title (e.g. the key) and a line under it.
  badge?: React.ReactNode;
  subtitle?: React.ReactNode;
  // Dialog only: an icon in a tinted circle above the title.
  icon?: React.ReactNode;
}

const FOCUSABLE =
  'a[href], button:not([disabled]), input, textarea, select, [tabindex]:not([tabindex="-1"])';

// Shared by BottomSheet and Dialog: Escape and backdrop close, focus stays inside, scroll is locked.
const Modal: React.FC<ModalProps> = ({
  variant,
  title,
  onClose,
  children,
  badge,
  subtitle,
  icon,
}) => {
  const panelRef = useRef<HTMLDivElement>(null);
  const titleId = useId();
  const onCloseRef = useRef(onClose);
  onCloseRef.current = onClose;

  useEffect(() => {
    const previouslyFocused = document.activeElement as HTMLElement | null;
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    panelRef.current?.focus();

    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        onCloseRef.current();
        return;
      }
      if (event.key !== 'Tab' || !panelRef.current) return;
      const focusable = Array.from(panelRef.current.querySelectorAll<HTMLElement>(FOCUSABLE));
      if (focusable.length === 0) return;
      const first = focusable[0];
      const last = focusable[focusable.length - 1];
      if (event.shiftKey && document.activeElement === first) {
        event.preventDefault();
        last.focus();
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault();
        first.focus();
      }
    };
    document.addEventListener('keydown', onKeyDown);

    return () => {
      document.removeEventListener('keydown', onKeyDown);
      document.body.style.overflow = previousOverflow;
      previouslyFocused?.focus();
    };
  }, []);

  const titleElement = (
    <h2 id={titleId} className={styles.title}>
      {title}
    </h2>
  );

  return createPortal(
    // The backdrop click is a convenience; Escape and the buttons inside are the accessible ways to close.
    // eslint-disable-next-line jsx-a11y/click-events-have-key-events, jsx-a11y/no-static-element-interactions
    <div
      className={`${styles.backdrop} ${variant === 'sheet' ? styles.sheetLayout : styles.dialogLayout}`}
      onClick={(event) => {
        if (event.target === event.currentTarget) onClose();
      }}
    >
      <div
        ref={panelRef}
        className={`${styles.panel} ${styles[variant]}`}
        role="dialog"
        aria-modal="true"
        aria-labelledby={titleId}
        tabIndex={-1}
      >
        {variant === 'sheet' ? (
          <>
            <div className={styles.handle} aria-hidden="true" />
            <div className={styles.sheetHeader}>
              <div className={styles.headingGroup}>
                {badge}
                <div className={styles.headingText}>
                  {titleElement}
                  {subtitle}
                </div>
              </div>
              <button
                type="button"
                className={styles.closeButton}
                onClick={onClose}
                aria-label={he.common.close}
              >
                <CloseIcon />
              </button>
            </div>
          </>
        ) : (
          <>
            {icon && <span className={styles.iconCircle}>{icon}</span>}
            {titleElement}
          </>
        )}
        <div className={styles.body}>{children}</div>
      </div>
    </div>,
    document.body
  );
};

export default Modal;
