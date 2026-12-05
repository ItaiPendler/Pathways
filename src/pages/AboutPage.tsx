import React from 'react';
import { useNavigate } from 'react-router-dom';
import ScreenHeader from '../components/ScreenHeader';
import { useDocumentTitle } from '../hooks/useDocumentTitle';
import { he } from '../strings/he';
import styles from './pages.module.css';

const AboutPage: React.FC = () => {
  const navigate = useNavigate();
  useDocumentTitle(he.about.title);

  return (
    <div className={styles.page}>
      <ScreenHeader onBack={() => navigate('/')} />
      <h1 className={styles.title}>{he.about.title}</h1>
      {he.about.sections.map((section) => (
        <section key={section.title} className={styles.aboutSection}>
          <h2 className={styles.aboutHeading}>{section.title}</h2>
          <p className={styles.dialogText}>{section.text}</p>
        </section>
      ))}
    </div>
  );
};

export default AboutPage;
