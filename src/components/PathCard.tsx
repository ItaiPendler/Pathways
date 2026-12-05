import React from 'react';
import { he } from '../strings/he';
import { ArrowPathIcon } from './icons';
import styles from './PathCard.module.css';

export interface PathStep {
  key: string;
  label: string;
}

interface PathCardProps {
  phoneNumber: string;
  steps: readonly PathStep[];
}

// The first key is on the right and the arrows point left, following the reading direction.
const PathCard: React.FC<PathCardProps> = ({ phoneNumber, steps }) => (
  <section className={styles.card}>
    <p className={styles.intro}>
      {he.pathCard.dialing}{' '}
      <bdi dir="ltr" className={styles.number}>
        {phoneNumber}
      </bdi>{' '}
      {he.pathCard.thenPress}
    </p>
    <ol className={styles.digits} aria-hidden="true">
      {steps.map((step, index) => (
        // eslint-disable-next-line react/no-array-index-key
        <React.Fragment key={`${index}-${step.key}`}>
          {index > 0 && (
            <li className={styles.arrow}>
              <ArrowPathIcon className={styles.arrowIcon} />
            </li>
          )}
          <li>
            <bdi>{step.key}</bdi>
          </li>
        </React.Fragment>
      ))}
    </ol>
    <ol className={styles.steps}>
      {steps.map((step, index) => (
        // eslint-disable-next-line react/no-array-index-key
        <li key={`${index}-${step.key}`} className={styles.step}>
          <bdi className={styles.stepKey}>{step.key}</bdi>
          <span aria-label={he.pathCard.step(step.key, step.label)}>{step.label}</span>
        </li>
      ))}
    </ol>
  </section>
);

export default PathCard;
