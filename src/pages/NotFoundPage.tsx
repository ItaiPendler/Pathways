import React from 'react';
import { LinkButton } from '../components/Button';
import EmptyState from '../components/EmptyState';
import { NotFoundIcon } from '../components/icons';
import { he } from '../strings/he';
import styles from './pages.module.css';

const NotFoundPage: React.FC = () => (
  <div className={styles.page}>
    <EmptyState icon={<NotFoundIcon />} title={he.notFound.title} text={he.notFound.text}>
      <LinkButton to="/">{he.notFound.search}</LinkButton>
      <LinkButton to="/new" variant="outline">
        {he.notFound.add}
      </LinkButton>
    </EmptyState>
  </div>
);

export default NotFoundPage;
