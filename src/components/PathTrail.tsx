import React from 'react';
import { he } from '../strings/he';
import styles from './PathTrail.module.css';

export const KeyBadge: React.FC<{ keyName: string }> = ({ keyName }) => (
  <bdi className={styles.badge}>{keyName}</bdi>
);

// "הקשתם 2 · 4" with each key as a badge.
const PathTrail: React.FC<{ keys: readonly string[] }> = ({ keys }) => {
  if (keys.length === 0) return null;
  return (
    <p className={styles.trail}>
      <span>{he.pathTrail.pressed}</span>
      {keys.map((key, index) => (
        // The same key can appear at several depths, so the index is part of the key.
        // eslint-disable-next-line react/no-array-index-key
        <React.Fragment key={`${index}-${key}`}>
          {index > 0 && <span aria-hidden="true">·</span>}
          <KeyBadge keyName={key} />
        </React.Fragment>
      ))}
    </p>
  );
};

export default PathTrail;
