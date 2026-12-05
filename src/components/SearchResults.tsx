import React from 'react';
import { Link } from 'react-router-dom';
import { getMatchRanges, matchesQuery, SearchGroup, SearchResult } from '../lib/search';
import { pathSearch } from '../lib/path';
import { he } from '../strings/he';
import { ArrowPathIcon, ChevronIcon } from './icons';
import { KeyBadge } from './PathTrail';
import styles from './SearchResults.module.css';

// Bolds the parts of `text` that match the query.
const Highlight: React.FC<{ text: string; query: string }> = ({ text, query }) => {
  const parts: React.ReactNode[] = [];
  let cursor = 0;
  getMatchRanges(text, query).forEach(([start, end]) => {
    if (start > cursor) parts.push(text.slice(cursor, start));
    parts.push(
      <mark key={start} className={styles.match}>
        {text.slice(start, end)}
      </mark>,
    );
    cursor = end;
  });
  if (cursor < text.length) parts.push(text.slice(cursor));
  return <>{parts}</>;
};

const ResultRow: React.FC<{ result: SearchResult; companyId: string; query: string }> = ({
  result,
  companyId,
  query,
}) => (
  <li>
    <Link
      className={styles.row}
      to={`/c/${companyId}/${result.lineId}${pathSearch(result.path)}`}
    >
      <span className={styles.rowText}>
        <span className={styles.label}>
          <Highlight text={result.node.label} query={query} />
        </span>
        {result.node.note && matchesQuery(result.node.note, query) && (
          <span className={styles.note}>
            <Highlight text={result.node.note} query={query} />
          </span>
        )}
        <span className={styles.where}>
          <span className={styles.chips} aria-hidden="true">
            {result.path.map((key, index) => (
              // The same key can appear at several depths.
              // eslint-disable-next-line react/no-array-index-key
              <React.Fragment key={`${index}-${key}`}>
                {index > 0 && <ArrowPathIcon className={styles.arrow} />}
                <KeyBadge keyName={key} />
              </React.Fragment>
            ))}
          </span>
          <span className={styles.menu}>
            {result.parentLabels.length > 0
              ? result.parentLabels.join(' › ')
              : he.menu.mainMenu}
          </span>
        </span>
      </span>
      <ChevronIcon className={styles.chevron} />
    </Link>
  </li>
);

interface SearchResultsProps {
  companyId: string;
  groups: SearchGroup[];
  query: string;
  onBackToKeypad: () => void;
}

const SearchResults: React.FC<SearchResultsProps> = ({
  companyId,
  groups,
  query,
  onBackToKeypad,
}) => {
  const total = groups.reduce((sum, group) => sum + group.results.length, 0);

  return (
    <div className={styles.wrapper}>
      <p className={styles.summary} role="status">
        {total === 0 ? he.search.noResults : he.search.summary(total, groups.length)}
      </p>
      {groups.map((group) => (
        <section key={group.line.id}>
          <h3 className={styles.heading}>
            <span className={styles.headingLabel}>{group.line.label}</span>
            <bdi dir="ltr" className={styles.headingPhone}>
              {group.line.phoneNumber}
            </bdi>
            {group.isCurrent && <span className={styles.current}>{he.search.current}</span>}
          </h3>
          <ul className={styles.list}>
            {group.results.map((result) => (
              <ResultRow
                key={result.path.join(',')}
                result={result}
                companyId={companyId}
                query={query}
              />
            ))}
          </ul>
        </section>
      ))}
      <div className={styles.footer}>
        <p>{he.search.notWhat}</p>
        <button type="button" onClick={onBackToKeypad}>
          {he.search.backToKeypad}
        </button>
      </div>
    </div>
  );
};

export default SearchResults;
