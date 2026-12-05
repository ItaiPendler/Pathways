import React from 'react';
import { KEYPAD_KEYS } from '../config/limits';
import { he } from '../strings/he';
import type { MenuNode } from '../types';
import { PhoneIcon, PlusIcon } from './icons';
import styles from './Keypad.module.css';

export type KeypadMode = 'browse' | 'edit';

interface KeypadKeyProps {
  keyName: string;
  node?: MenuNode;
  mode: KeypadMode;
  changed?: boolean;
  invalid?: boolean;
  onSelect: (key: string, node: MenuNode | undefined) => void;
}

export const KeypadKey: React.FC<KeypadKeyProps> = ({
  keyName,
  node,
  mode,
  changed,
  invalid,
  onSelect,
}) => {
  const editable = mode === 'edit';
  const classes = [
    styles.key,
    !node && styles.unused,
    !node && editable && styles.addable,
    node?.after === 'agent' && styles.agent,
    editable && changed && styles.changed,
    invalid && styles.invalid,
  ]
    .filter(Boolean)
    .join(' ');

  let ariaLabel: string;
  if (node) ariaLabel = he.keypad.keyWithOption(keyName, node.label);
  else ariaLabel = editable ? he.keypad.keyAdd(keyName) : he.keypad.keyEmpty(keyName);

  return (
    <button
      type="button"
      className={classes}
      aria-label={ariaLabel}
      disabled={!node && !editable}
      onClick={() => onSelect(keyName, node)}
    >
      <span className={styles.digit}>{keyName}</span>
      {node && (
        <span className={styles.label} dir="auto">
          {node.label}
        </span>
      )}
      {node && node.after !== 'submenu' && (
        <PhoneIcon className={`${styles.icon} ${editable && changed ? styles.iconStart : ''}`} />
      )}
      {!node && editable && <PlusIcon className={styles.plus} />}
      {editable && changed && <span className={styles.tag}>{he.keypad.changed}</span>}
    </button>
  );
};

interface KeypadProps {
  level: MenuNode[];
  mode: KeypadMode;
  onSelect: (key: string, node: MenuNode | undefined) => void;
  changedKeys?: ReadonlySet<string>;
  invalidKeys?: ReadonlySet<string>;
}

// Always 1 2 3 / 4 5 6 / 7 8 9 / * 0 #, left to right, even in RTL.
const Keypad: React.FC<KeypadProps> = ({ level, mode, onSelect, changedKeys, invalidKeys }) => (
  <div className={styles.grid}>
    {KEYPAD_KEYS.map((key) => (
      <KeypadKey
        key={key}
        keyName={key}
        node={level.find((node) => node.key === key)}
        mode={mode}
        changed={changedKeys?.has(key)}
        invalid={invalidKeys?.has(key)}
        onSelect={onSelect}
      />
    ))}
  </div>
);

export default Keypad;
