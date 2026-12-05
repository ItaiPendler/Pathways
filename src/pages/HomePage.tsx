import React, { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { Button } from '../components/Button';
import CompanyBadge from '../components/CompanyBadge';
import { ChevronIcon, PlusIcon } from '../components/icons';
import SearchField from '../components/SearchField';
import { useCompanies } from '../hooks/useCompanies';
import { filterCompanies, sortCompanies } from '../lib/companies';
import { he } from '../strings/he';
import type { Company } from '../types';
import styles from './HomePage.module.css';
import pageStyles from './pages.module.css';

const CompanyRow: React.FC<{ company: Company }> = ({ company }) => (
  <li>
    <Link className={styles.row} to={`/c/${company.id}`}>
      <CompanyBadge icon={company.icon} />
      <span className={styles.name}>{company.name}</span>
      <span className={styles.detail}>
        {company.lines.length === 1 ? (
          <bdi dir="ltr">{company.lines[0].phoneNumber}</bdi>
        ) : (
          he.home.numbersCount(company.lines.length)
        )}
      </span>
      <ChevronIcon className={styles.chevron} />
    </Link>
  </li>
);

const HomePage: React.FC = () => {
  const { state, retry } = useCompanies();
  const [query, setQuery] = useState('');

  const visible = useMemo(
    () =>
      state.status === 'ready' ? sortCompanies(filterCompanies(state.companies, query)) : [],
    [state, query]
  );
  const searching = query.trim() !== '';

  return (
    <div className={pageStyles.page}>
      <header className={styles.header}>
        <span className={styles.brand}>{he.appName}</span>
        <Link className={styles.add} to="/new">
          <PlusIcon />
          {he.home.addCompany}
        </Link>
      </header>
      <h1 className={pageStyles.title}>{he.home.title}</h1>
      <SearchField
        value={query}
        onChange={setQuery}
        placeholder={he.home.searchPlaceholder}
        label={he.home.searchLabel}
      />

      {state.status === 'loading' && (
        <p className={pageStyles.centered} role="status">
          {he.common.loading}
        </p>
      )}
      {state.status === 'error' && (
        <div className={pageStyles.centered}>
          <p role="alert">{he.common.error}</p>
          <Button variant="outline" fullWidth={false} onClick={retry}>
            {he.retry}
          </Button>
        </div>
      )}
      {state.status === 'ready' && (
        <>
          <p className={pageStyles.eyebrow}>{searching ? he.home.results : he.home.allCompanies}</p>
          {visible.length > 0 ? (
            <ul className={styles.list}>
              {visible.map((company) => (
                <CompanyRow key={company.id} company={company} />
              ))}
            </ul>
          ) : (
            <div className={pageStyles.centered} role="status">
              <p>{searching ? he.home.noResults : he.home.noCompanies}</p>
              <Link to="/new">{he.home.addCompany}</Link>
            </div>
          )}
        </>
      )}

      <div className={styles.footer}>
        <p>{he.home.missingCompany}</p>
        <Link to="/new">{he.home.addYourself}</Link>
        <Link className={styles.about} to="/about">
          {he.common.about}
        </Link>
      </div>
    </div>
  );
};

export default HomePage;
